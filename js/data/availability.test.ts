import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { plant, pot } from "../test-products.ts";
import { monthOf, nextOfMonths, shownAs } from "./availability.ts";

describe("monthOf: the month in Accra", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("is still December late on New Year's Eve", () => {
    expect(monthOf(new Date("2026-12-31T23:30:00Z"))).toBe("December");
  });

  test("is January just after midnight on New Year's Day", () => {
    expect(monthOf(new Date("2027-01-01T00:30:00Z"))).toBe("January");
  });

  test("follows Accra, not a visitor's phone set to another time zone", () => {
    // A phone in New York: at 00:30 on 1 January in Accra, its own clock
    // still says 31 December
    jest.spyOn(Date.prototype, "getMonth").mockReturnValue(11);

    expect(monthOf(new Date("2027-01-01T00:30:00Z"))).toBe("January");
  });
});

describe("nextOfMonths: when a product is back", () => {
  test("is the next of its months later this year", () => {
    expect(nextOfMonths(["March", "September"], "July")).toBe("September");
  });

  test("goes round to next year after its last month", () => {
    expect(nextOfMonths(["March", "September"], "October")).toBe("March");
  });

  test("does not depend on the order the months are listed in", () => {
    expect(nextOfMonths(["September", "March"], "July")).toBe("September");
  });

  test("skips the current month, so it never says back in the month it already is", () => {
    expect(nextOfMonths(["July", "August"], "July")).toBe("August");
  });
});

describe("shownAs: what the page shows for a product", () => {
  test("in stock when Ama has some", () => {
    expect(shownAs(plant("pothos"), "July")).toBe("in stock");
  });

  test("out of stock, still shown, when the count is 0", () => {
    const soldOut = plant("pothos", 25, {
      stock: { type: "restocked", status: "selling", count: 0 },
    });
    expect(shownAs(soldOut, "July")).toBe("out of stock");
  });

  test("in stock for a one-off that has not sold", () => {
    const oneOff = plant("monstera", 90, {
      stock: { type: "oneOff", status: "inStock" },
    });
    expect(shownAs(oneOff, "July")).toBe("in stock");
  });

  test("hidden for a one-off that has sold", () => {
    const sold = pot("green-pot", 45, {
      stock: { type: "oneOff", status: "sold" },
    });
    expect(shownAs(sold, "July")).toBe("hidden");
  });

  test("hidden for something Ama no longer stocks", () => {
    const gone = pot("old-pot", 20, {
      stock: { type: "restocked", status: "noLongerStocked" },
    });
    expect(shownAs(gone, "July")).toBe("hidden");
  });

  test("back in its next month when it is out of season, even with some in stock", () => {
    const spiderPlant = plant("spider-plant", 30, {
      season: { seasonal: true, months: ["March", "April", "May"] },
    });
    expect(shownAs(spiderPlant, "July")).toBe("back in March");
  });

  test("follows its stock inside its season", () => {
    const inSeason = plant("peace-lily", 55, {
      season: { seasonal: true, months: ["December"] },
    });
    const soldOutInSeason = plant("peace-lily", 55, {
      season: { seasonal: true, months: ["December"] },
      stock: { type: "restocked", status: "selling", count: 0 },
    });
    expect(shownAs(inSeason, "December")).toBe("in stock");
    expect(shownAs(soldOutInSeason, "December")).toBe("out of stock");
  });

  test("hidden, never back in a month, for a sold seasonal one-off", () => {
    const soldSeasonal = plant("rare-orchid", 120, {
      season: { seasonal: true, months: ["March"] },
      stock: { type: "oneOff", status: "sold" },
    });
    expect(shownAs(soldSeasonal, "July")).toBe("hidden");
  });
});
