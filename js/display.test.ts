import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import { initDisplayOptions } from "./display.ts";

// jsdom has no light or dark setting, so each test sets the phone's own
// setting here, and can switch it while the page is open.
let phoneIsDark = false;
let phoneChanged: (() => void) | undefined;

function setPhoneDark(dark: boolean): void {
  phoneIsDark = dark;
  phoneChanged?.();
}

function button(): HTMLButtonElement {
  const element = document.querySelector<HTMLButtonElement>(
    '[data-js="theme-toggle"]',
  );
  if (!element) throw new Error("No Dim button");
  return element;
}

function status(): string | null | undefined {
  return document.querySelector('[data-js="theme-status"]')?.textContent;
}

beforeEach(() => {
  phoneIsDark = false;
  phoneChanged = undefined;
  window.matchMedia = (query: string) =>
    ({
      media: query,
      get matches() {
        return phoneIsDark;
      },
      addEventListener: (_type: string, listener: () => void) => {
        phoneChanged = listener;
      },
    }) as unknown as MediaQueryList;

  delete document.documentElement.dataset.theme;
  localStorage.clear();
  document.body.innerHTML = `
    <button type="button" data-js="theme-toggle" aria-pressed="false" hidden>
      Dim this page
    </button>
    <p role="status" data-js="theme-status"></p>`;
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("the Dim this page button", () => {
  test("appears once its script is running", () => {
    initDisplayOptions();

    expect(button().hidden).toBe(false);
  });

  test("turns Dim on: dark colours, pressed, and remembered", () => {
    initDisplayOptions();

    button().click();

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(button().getAttribute("aria-pressed")).toBe("true");
    expect(localStorage.getItem("apc-theme")).toBe("dark");
    expect(status()).toBe("Dim is on. This device will remember it.");
  });

  test("turns Dim off again on a second press", () => {
    initDisplayOptions();

    button().click();
    button().click();

    expect(document.documentElement.dataset.theme).toBe("light");
    expect(button().getAttribute("aria-pressed")).toBe("false");
    expect(localStorage.getItem("apc-theme")).toBe("light");
    expect(status()).toBe("Dim is off. This device will remember it.");
  });

  test("follows a phone set to dark until the visitor chooses", () => {
    setPhoneDark(true);

    initDisplayOptions();

    expect(button().getAttribute("aria-pressed")).toBe("true");
  });

  test("on a dark phone, the first press turns Dim off", () => {
    setPhoneDark(true);
    initDisplayOptions();

    button().click();

    expect(document.documentElement.dataset.theme).toBe("light");
    expect(button().getAttribute("aria-pressed")).toBe("false");
  });

  test("keeps in step when the phone switches to dark while the page is open", () => {
    initDisplayOptions();

    setPhoneDark(true);

    expect(button().getAttribute("aria-pressed")).toBe("true");
  });

  test("a saved choice wins over the phone's setting", () => {
    setPhoneDark(true);
    document.documentElement.dataset.theme = "light";

    initDisplayOptions();

    expect(button().getAttribute("aria-pressed")).toBe("false");
  });

  test("still dims, without promising to remember, when storage is blocked", () => {
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Storage is blocked");
    });
    initDisplayOptions();

    button().click();

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(status()).toBe("Dim is on.");
  });

  test("still works on a page without the status line", () => {
    document.querySelector('[data-js="theme-status"]')?.remove();
    initDisplayOptions();

    expect(() => button().click()).not.toThrow();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
