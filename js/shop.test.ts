// Tests for the parts of js/shop.ts that come from Johnson's shop (PR #48, with
// #54's listedProducts): reading the category from the address, a category that
// doesn't exist, what each item's stock label says, and Back. The search, sort,
// tick boxes and chips came with Halle's redesign, so they aren't tested here.
//
// initShop reads the address, the shop's products and today's date itself. The
// tests set the address, fix the clock (the one thing the code does not control)
// and use the placeholder products in js/data/products.ts. Its header says which
// states they include (a sold one-off, a plant that is back in March, and so on).
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import { initAskAbout } from "./ask-about.ts";
import { initShop } from "./shop.ts";

// 17 December 2026, mid-morning in Accra
const december = new Date("2026-12-17T10:00:00Z");

// The parts of shop.html that shop.ts uses, with the same data-js hooks
const shopPage = `
  <h1 data-js="shop-heading">What Ama sells</h1>
  <details data-js="shop-filters">
    <summary>Filters <span data-js="shop-filters-count" hidden></span></summary>
    <div data-js="shop-categories"></div>
    <button type="button" data-js="shop-clear" hidden>Clear all</button>
  </details>
  <input type="search" data-js="shop-search" />
  <select data-js="shop-sort">
    <option value="">Featured</option>
    <option value="price-low">Price: low to high</option>
    <option value="price-high">Price: high to low</option>
    <option value="name">Name: A to Z</option>
  </select>
  <p role="status" data-js="shop-status"></p>
  <ul data-js="shop-chips"></ul>
  <div data-js="shop-grid"></div>`;

function find(hook: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-js="${hook}"]`);
  if (!element)
    throw new Error(`data-js="${hook}" is missing from the test page`);
  return element;
}

function itemNames(): string[] {
  return [...document.querySelectorAll(".shop-item h2")].map(
    (name) => name.textContent ?? "",
  );
}

function itemCalled(name: string): Element | undefined {
  return [...document.querySelectorAll(".shop-item")].find(
    (item) => item.querySelector("h2")?.textContent === name,
  );
}

// Opens the shop at an address such as "?category=pots"
function openShop(search = ""): void {
  window.history.replaceState(null, "", `/shop.html${search}`);
  document.body.innerHTML = shopPage;
  initShop();
}

describe("initShop", () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(december);
    // jsdom cannot scroll, and "Ask about this" scrolls to the question box
    Element.prototype.scrollIntoView = () => {};
    // jsdom has no screen sizes; the shop only asks whether it is a laptop
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        addEventListener: () => {},
      }),
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    document.body.replaceChildren();
    window.history.replaceState(null, "", "/");
  });

  test("shows everything Ama sells when the address names no category", () => {
    openShop();

    expect(find("shop-status").textContent).toBe("13 items");
  });

  test("shows only pots when the address asks for pots, and names them in the heading", () => {
    openShop("?category=pots");

    expect(itemNames()).toContain("Small terracotta pot");
    expect(itemNames()).not.toContain("Golden pothos");
    expect(find("shop-heading").textContent).toBe("Pots & Planters");
  });

  test("shows everything and says so when the address names a category that does not exist", () => {
    openShop("?category=plants");

    expect(find("shop-status").textContent).toBe(
      "We couldn't find that category, so here is everything Ama sells (13 items).",
    );
  });

  test("treats a name every object has, such as toString, as a category that does not exist", () => {
    openShop("?category=toString");

    expect(find("shop-status").textContent).toBe(
      "We couldn't find that category, so here is everything Ama sells (13 items).",
    );
  });

  test("never shows a one-off that has been sold, or something Ama no longer stocks", () => {
    openShop();

    expect(itemNames()).not.toContain("Green ceramic pot");
    expect(itemNames()).not.toContain("Hand trowel");
  });

  test("labels a plant that is out of season with the month it is back", () => {
    openShop("?category=houseplants");

    expect(
      itemCalled("Spider plant")?.querySelector(".shop-stock")?.textContent,
    ).toBe("Back in March");
  });

  test("keeps an item with none left on the page, labelled out of stock", () => {
    openShop();

    expect(
      itemCalled("Watering can (2 litres)")?.querySelector(".shop-stock")
        ?.textContent,
    ).toBe("Out of stock");
  });

  test("gives a pot its size and material", () => {
    openShop("?category=pots");

    expect(
      itemCalled("Small terracotta pot")?.querySelector(".shop-details")
        ?.textContent,
    ).toBe("12 cm wide, terracotta");
  });

  test("going Back shows the list for the address it goes back to", () => {
    openShop("?category=pots");
    window.history.replaceState(null, "", "/shop.html?category=soil");

    window.dispatchEvent(new PopStateEvent("popstate"));

    expect(find("shop-heading").textContent).toBe("Soil & Accessories");
  });

  test("shows everything on an older phone, whose browser has no Object.hasOwn", () => {
    // Safari before 15.4 and Chrome before 93 don't have Object.hasOwn
    const hasOwn = Object.hasOwn;
    Reflect.deleteProperty(Object, "hasOwn");
    try {
      openShop();
    } catch {
      // main.ts catches a feature's error the same way, so the page carries on
    } finally {
      Object.hasOwn = hasOwn;
    }

    expect(find("shop-status").textContent).toBe("13 items");
  });

  // Extra test (EE-06 deliverable 5). An INTEGRATION TEST of the join between
  // Johnson's shop and Halle's "Ask about this" (js/ask-about.ts). They only work
  // together through the button the shop draws: data-js="ask-about" with the item's
  // name in data-product (shared contract, section 3). Each side's own tests use a
  // stand-in for the other, so until now nothing checked that the two still meet.
  test("pressing an item's Ask about this starts a question that names that item", () => {
    openShop("?category=houseplants");
    document.body.insertAdjacentHTML(
      "beforeend",
      '<form data-js="contact-form"><textarea data-js="contact-message"></textarea></form>',
    );
    initAskAbout();
    const askButton = itemCalled("Golden pothos")?.querySelector("button");

    askButton?.click();

    expect(
      document.querySelector<HTMLTextAreaElement>('[data-js="contact-message"]')
        ?.value,
    ).toBe("Hi Ama, I have a question about the golden pothos. ");
  });
});
