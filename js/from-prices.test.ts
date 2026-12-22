import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import { priceFormat } from "./catalogue.ts";
import { initFromPrices } from "./from-prices.ts";
import { accessory, plant, pot } from "./test-products.ts";

const december = new Date("2026-12-10T12:00:00Z");

function priceFor(category: string): HTMLElement {
  const price = document.querySelector<HTMLElement>(
    `[data-js="from-price"][data-category="${category}"]`,
  );
  if (!price) throw new Error(`No price for ${category}`);
  return price;
}

const from = (cedis: number) => `From ${priceFormat.format(cedis)}`;

beforeEach(() => {
  document.body.innerHTML = `
    <p class="price" data-js="from-price" data-category="houseplants" hidden></p>
    <p class="price" data-js="from-price" data-category="pots" hidden></p>
    <p class="price" data-js="from-price" data-category="soil" hidden></p>`;
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("the From prices on the home page category cards", () => {
  test("shows the lowest price in each category", () => {
    initFromPrices(december, [
      plant("monstera", 90),
      plant("pothos", 25),
      plant("snake-plant", 40),
      pot("big-pot", 80),
      pot("small-pot", 15),
      accessory("gloves", 10),
    ]);

    expect(priceFor("houseplants").textContent).toBe(from(25));
    expect(priceFor("pots").textContent).toBe(from(15));
    expect(priceFor("soil").textContent).toBe(from(10));
  });

  test("shows the price once it has one", () => {
    initFromPrices(december, [plant("pothos", 25)]);

    expect(priceFor("houseplants").hidden).toBe(false);
  });

  test("never takes the lowest price from a sold one-off", () => {
    initFromPrices(december, [
      pot("sold-pot", 5, { stock: { type: "oneOff", status: "sold" } }),
      pot("small-pot", 15),
    ]);

    expect(priceFor("pots").textContent).toBe(from(15));
  });

  test("never takes the lowest price from something Ama no longer stocks", () => {
    initFromPrices(december, [
      plant("old-plant", 5, {
        stock: { type: "restocked", status: "noLongerStocked" },
      }),
      plant("pothos", 25),
    ]);

    expect(priceFor("houseplants").textContent).toBe(from(25));
  });

  test("never takes the lowest price from a product with a mistake in its data", () => {
    jest.spyOn(console, "error").mockImplementation(() => {});

    initFromPrices(december, [plant("free-plant", 0), plant("pothos", 25)]);

    expect(priceFor("houseplants").textContent).toBe(from(25));
  });

  // The card uses the same list as the shop, so its price is always one the
  // shop shows, even when that item says "Out of stock" or "Back in March"
  test("can take the lowest price from an item that is out of stock", () => {
    initFromPrices(december, [
      plant("sold-out-pothos", 20, {
        stock: { type: "restocked", status: "selling", count: 0 },
      }),
      plant("snake-plant", 40),
    ]);

    expect(priceFor("houseplants").textContent).toBe(from(20));
  });

  test("can take the lowest price from a plant that is out of season", () => {
    initFromPrices(december, [
      plant("spider-plant", 20, {
        season: { seasonal: true, months: ["March", "April", "May"] },
      }),
      plant("snake-plant", 40),
    ]);

    expect(priceFor("houseplants").textContent).toBe(from(20));
  });

  test("leaves a category's price hidden and empty when nothing in it is on sale", () => {
    initFromPrices(december, [plant("pothos", 25)]);

    expect(priceFor("pots").hidden).toBe(true);
    expect(priceFor("pots").textContent).toBe("");
  });

  test("ignores a price box whose category does not exist", () => {
    document.body.insertAdjacentHTML(
      "beforeend",
      '<p data-js="from-price" data-category="cactus" hidden></p>',
    );

    initFromPrices(december, [plant("pothos", 25)]);

    expect(priceFor("cactus").hidden).toBe(true);
    expect(priceFor("cactus").textContent).toBe("");
  });

  test("shows the prices on an older phone, whose browser has no Object.hasOwn", () => {
    // Safari before 15.4 and Chrome before 93 do not have it
    const hasOwn = Object.hasOwn;
    Reflect.deleteProperty(Object, "hasOwn");
    try {
      initFromPrices(december, [plant("pothos", 25), pot("small-pot", 15)]);
    } finally {
      Object.hasOwn = hasOwn;
    }

    expect(priceFor("houseplants").textContent).toBe(from(25));
    expect(priceFor("pots").textContent).toBe(from(15));
  });

  test("does nothing on a page without the category cards", () => {
    document.body.innerHTML = "<main></main>";

    expect(() => initFromPrices(december, [plant("pothos", 25)])).not.toThrow();
  });
});
