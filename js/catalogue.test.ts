// Tests for Johnson's js/catalogue.ts (PR #54): which products a page can show
// on a date, and how prices are written. listedProducts takes the products and
// the date as arguments, so these tests pass their own and need no mocks, except
// a spy on console.error where a product is left out.
import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { listedProducts, priceFormat } from "./catalogue.ts";
import type { Plant } from "./data/types.ts";

// 17 December 2026, mid-morning in Accra
const december = new Date("2026-12-17T10:00:00Z");

// A plant that breaks no rule and is sold all year. Each test changes only the
// field it is about, so a failure points at that field.
function plant(changes: Partial<Plant> = {}): Plant {
  return {
    id: "test-plant",
    kind: "plant",
    name: "Test plant",
    price: 20,
    description: "A plant made up for the tests.",
    image: "images/products/test-plant.jpg",
    alt: "A test plant in a pot",
    season: { seasonal: false },
    stock: { type: "restocked", status: "selling", count: 3 },
    careLevel: "easy",
    ...changes,
  };
}

describe("listedProducts", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("lists a product with nothing wrong as in stock", () => {
    const product = plant();

    const listed = listedProducts([product], december);

    expect(listed).toEqual([{ product, shown: "in stock" }]);
  });

  test("leaves out a product with a price of 0 and logs which product and why", () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});

    const listed = listedProducts(
      [plant({ id: "free-plant", price: 0 })],
      december,
    );

    expect(listed).toEqual([]);
    expect(log).toHaveBeenCalledWith(
      expect.stringContaining(
        'Left "free-plant" out of the page: price must be above 0',
      ),
    );
  });

  test("leaves out only the bad product, keeping the good ones before and after it", () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const before = plant({ id: "before", name: "Before" });
    const bad = plant({ id: "bad", price: 0 });
    const after = plant({ id: "after", name: "After" });

    const listed = listedProducts([before, bad, after], december);

    expect(listed.map(({ product }) => product.name)).toEqual([
      "Before",
      "After",
    ]);
  });

  test("keeps the first of two products with the same id and leaves out the second", () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const first = plant({ id: "twin", name: "First twin" });
    const second = plant({ id: "twin", name: "Second twin" });

    const listed = listedProducts([first, second], december);

    expect(listed.map(({ product }) => product.name)).toEqual(["First twin"]);
  });

  test("leaves out a one-off that has been sold", () => {
    const sold = plant({ stock: { type: "oneOff", status: "sold" } });

    const listed = listedProducts([sold], december);

    expect(listed).toEqual([]);
  });

  test("leaves out a product Ama no longer stocks", () => {
    const gone = plant({
      stock: { type: "restocked", status: "noLongerStocked" },
    });

    const listed = listedProducts([gone], december);

    expect(listed).toEqual([]);
  });

  test("keeps a product with none left and labels it out of stock", () => {
    const none = plant({
      stock: { type: "restocked", status: "selling", count: 0 },
    });

    const listed = listedProducts([none], december);

    expect(listed.map(({ shown }) => shown)).toEqual(["out of stock"]);
  });

  test("labels a seasonal product outside its months with the month it is back", () => {
    const spring = plant({
      season: { seasonal: true, months: ["March", "April"] },
    });

    const listed = listedProducts([spring], december);

    expect(listed.map(({ shown }) => shown)).toEqual(["back in March"]);
  });

  test("logs nothing when every product is fine", () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});

    listedProducts([plant({ id: "one" }), plant({ id: "two" })], december);

    expect(log).not.toHaveBeenCalled();
  });
});

describe("priceFormat", () => {
  test("writes a price in Ghana cedis with two decimal places", () => {
    const text = priceFormat.format(25);

    expect(text).toBe("GH₵25.00");
  });
});
