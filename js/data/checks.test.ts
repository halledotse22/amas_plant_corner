import { describe, expect, test } from "@jest/globals";
import { accessory, plant, pot, soil } from "../test-products.ts";
import { problemsInList, problemsWith } from "./checks.ts";
import { products } from "./products.ts";

describe("problemsWith: the rules a type cannot check", () => {
  test("finds nothing wrong with a correct product of each kind", () => {
    for (const product of [
      plant("pothos"),
      pot("small-pot"),
      soil("potting-soil"),
      accessory("gloves"),
    ]) {
      expect(problemsWith(product)).toEqual([]);
    }
  });

  test.each([0, -5, Number.NaN])("rejects a price of %p", (price) => {
    expect(problemsWith(plant("pothos", price))).toEqual([
      expect.stringContaining("price must be above 0"),
    ]);
  });

  test.each(["name", "description", "image", "alt"] as const)(
    "rejects a %s that is only spaces",
    (field) => {
      expect(problemsWith(plant("pothos", 25, { [field]: "   " }))).toEqual([
        `${field} must not be empty`,
      ]);
    },
  );

  test.each([-1, 2.5])("rejects a stock count of %p", (count) => {
    const product = plant("pothos", 25, {
      stock: { type: "restocked", status: "selling", count },
    });
    expect(problemsWith(product)).toEqual([
      expect.stringContaining("count must be a whole number"),
    ]);
  });

  test("accepts a stock count of 0, which means out of stock", () => {
    const product = plant("pothos", 25, {
      stock: { type: "restocked", status: "selling", count: 0 },
    });
    expect(problemsWith(product)).toEqual([]);
  });

  test("rejects a pot with no material", () => {
    expect(problemsWith(pot("small-pot", 15, { material: " " }))).toEqual([
      "material must not be empty",
    ]);
  });

  test("rejects a pot with no width", () => {
    expect(problemsWith(pot("small-pot", 15, { widthCm: 0 }))).toEqual([
      expect.stringContaining("widthCm must be above 0"),
    ]);
  });

  test("rejects soil with no amount", () => {
    const empty = soil("potting-soil", 30, {
      amount: { value: 0, unit: "kg" },
    });
    expect(problemsWith(empty)).toEqual([
      expect.stringContaining("amount must be above 0"),
    ]);
  });

  test("reports every problem with a product, not just the first", () => {
    expect(
      problemsWith(pot("bad-pot", 0, { material: "", widthCm: 0 })),
    ).toHaveLength(3);
  });
});

describe("problemsInList: the whole product list", () => {
  test("rejects two products with the same id, naming it", () => {
    expect(problemsInList([plant("pothos"), plant("pothos")])).toEqual([
      "pothos: another product already has this id",
    ]);
  });

  test("names the product each problem belongs to", () => {
    expect(problemsInList([plant("pothos"), plant("free-plant", 0)])).toEqual([
      expect.stringMatching(/^free-plant: price must be above 0/),
    ]);
  });

  test("finds nothing wrong with Ama's real product list", () => {
    expect(problemsInList(products)).toEqual([]);
  });
});
