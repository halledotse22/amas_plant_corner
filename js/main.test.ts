// Extra test (EE-06 deliverable 5). main.ts runs each feature on its own, so an
// error in one can't stop the others. That is why, on an older phone, only some
// parts of the page went empty instead of all of it. Neither of us tested it.
import { afterEach, expect, jest, test } from "@jest/globals";
import { homePagePart } from "./test-page.ts";

// The care guides break the way they did on older phones
jest.mock("./care-tips.ts", () => ({
  initCareTips: () => {
    throw new TypeError("Object.hasOwn is not a function");
  },
}));

function find(hook: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-js="${hook}"]`);
  if (!element) throw new Error(`data-js="${hook}" is missing from the page`);
  return element;
}

afterEach(() => {
  jest.restoreAllMocks();
});

test("one broken feature on the home page doesn't stop the ones after it", async () => {
  document.body.innerHTML = homePagePart("body");
  // jsdom has no matchMedia; Dim only asks whether the phone is in dark mode
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
    }),
  });
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  const easyCareFallback = find("easy-care").textContent;

  await import("./main.ts");

  // All three come after the care guides in main.ts's list
  expect(find("contact-form").hidden).toBe(false);
  expect(find("easy-care").textContent).not.toBe(easyCareFallback);
  for (const price of document.querySelectorAll<HTMLElement>(
    '[data-js="from-price"]',
  )) {
    expect(price.hidden).toBe(false);
  }
  expect(log).toHaveBeenCalledWith(
    new TypeError("Object.hasOwn is not a function"),
  );
});
