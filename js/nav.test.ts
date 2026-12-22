import { afterEach, beforeEach, describe, expect, test } from "@jest/globals";
import { initNav } from "./nav.ts";

// initNav listens on the whole document (Escape, clicks outside the menu).
// Those listeners are removed after each test, so no test sees another's menu.
const added: [string, EventListenerOrEventListenerObject][] = [];
const addToDocument = document.addEventListener.bind(document);

function get<T extends HTMLElement>(name: string): T {
  const element = document.querySelector<T>(`[data-js="${name}"]`);
  if (!element) throw new Error(`No ${name}`);
  return element;
}

const toggle = () => get<HTMLButtonElement>("nav-toggle");
const menu = () => get<HTMLElement>("nav-menu");
const close = () => get<HTMLButtonElement>("nav-close");

function isOpen(): boolean {
  const expanded = toggle().getAttribute("aria-expanded") === "true";
  const shown = menu().classList.contains("is-open");
  if (expanded !== shown) {
    throw new Error(
      "The menu and its button disagree about whether it is open",
    );
  }
  return expanded;
}

beforeEach(() => {
  document.addEventListener = ((
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ) => {
    added.push([type, listener]);
    addToDocument(type, listener, options);
  }) as typeof document.addEventListener;

  document.body.innerHTML = `
    <header>
      <nav id="site-menu" data-js="nav-menu">
        <a class="menu-close" href="#menu-toggle">Close menu</a>
        <button type="button" class="menu-close" data-js="nav-close" hidden>Close menu</button>
        <ul>
          <li><a href="#what-we-sell">Shop</a></li>
          <li><a href="#ask-ama">Ask Ama</a></li>
        </ul>
      </nav>
      <button type="button" data-js="nav-toggle" aria-expanded="false" hidden>Menu</button>
    </header>
    <main><p id="outside">Somewhere else on the page</p><input id="search" /></main>`;
});

afterEach(() => {
  for (const [type, listener] of added.splice(0)) {
    document.removeEventListener(type, listener);
  }
  document.addEventListener = addToDocument;
});

describe("the phone menu", () => {
  test("shows its Menu and Close buttons once its script is running", () => {
    initNav();

    expect(toggle().hidden).toBe(false);
    expect(close().hidden).toBe(false);
  });

  test("starts closed", () => {
    initNav();

    expect(isOpen()).toBe(false);
  });

  test("opens from the Menu button and moves focus into it", () => {
    initNav();

    toggle().click();

    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(close());
  });

  test("closes from the Close button and sends focus back to Menu", () => {
    initNav();
    toggle().click();

    close().click();

    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(toggle());
  });

  test("closes when Menu is pressed again", () => {
    initNav();
    toggle().click();

    toggle().click();

    expect(isOpen()).toBe(false);
  });

  test("closes on Escape and sends focus back to Menu", () => {
    initNav();
    toggle().click();

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(toggle());
  });

  test("ignores other keys", () => {
    initNav();
    toggle().click();

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));

    expect(isOpen()).toBe(true);
  });

  test("closes when a section is chosen from it", () => {
    initNav();
    toggle().click();

    menu().querySelector<HTMLAnchorElement>('a[href="#ask-ama"]')?.click();

    expect(isOpen()).toBe(false);
  });

  test("closes on a click outside it", () => {
    initNav();
    toggle().click();

    document.getElementById("outside")?.click();

    expect(isOpen()).toBe(false);
  });

  test("stays open on a click inside it that is not a link", () => {
    initNav();
    toggle().click();

    menu().querySelector("ul")?.click();

    expect(isOpen()).toBe(true);
  });

  test("closes when focus is tabbed out of it, leaving focus where it went", () => {
    initNav();
    toggle().click();
    const search = document.getElementById("search");

    search?.focus();

    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(search);
  });

  test("does nothing on a page without the menu", () => {
    document.body.innerHTML = "<main></main>";

    expect(() => initNav()).not.toThrow();
  });
});
