import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import type { Product } from "./data/types.ts";
import { initInSeason, seasonEndsIn } from "./in-season.ts";
import { plant, pot } from "./test-products.ts";

// The real categories, with a product list each test sets for itself
let mockProducts: Product[] = [];
jest.mock("./data/products.ts", () => {
  const actual =
    jest.requireActual<typeof import("./data/products.ts")>(
      "./data/products.ts",
    );
  return {
    ...actual,
    get products() {
      return mockProducts;
    },
  };
});

const december = new Date("2026-12-10T12:00:00Z");
const july = new Date("2026-07-10T12:00:00Z");

const peaceLily = plant("peace-lily", 55, {
  name: "Peace lily",
  season: { seasonal: true, months: ["November", "December", "January"] },
});

function section(): HTMLElement {
  const element = document.querySelector<HTMLElement>('[data-js="in-season"]');
  if (!element) throw new Error("No In season now section");
  return element;
}

function plantNames(): (string | null)[] {
  return [...document.querySelectorAll('[data-js="in-season-list"] h3')].map(
    (heading) => heading.textContent,
  );
}

beforeEach(() => {
  document.body.innerHTML = `
    <section data-js="in-season" hidden>
      <ul data-js="in-season-list"></ul>
    </section>`;
});

describe("seasonEndsIn: the last month of the season a plant is in now", () => {
  test("is the last month of a season that runs into next year", () => {
    expect(seasonEndsIn(["November", "December", "January"], "December")).toBe(
      "January",
    );
  });

  test("counts from the first month of the season too", () => {
    expect(seasonEndsIn(["November", "December", "January"], "November")).toBe(
      "January",
    );
  });

  test("is this month when the season ends this month", () => {
    expect(seasonEndsIn(["March", "April", "May"], "May")).toBe("May");
  });

  test("stops at a gap, so a second season later in the year is not counted", () => {
    expect(seasonEndsIn(["March", "April", "September"], "March")).toBe(
      "April",
    );
  });

  test("works when the months are listed out of order", () => {
    expect(seasonEndsIn(["January", "November", "December"], "November")).toBe(
      "January",
    );
  });
});

describe("the In season now section", () => {
  test("lists a seasonal plant in its season and in stock", () => {
    mockProducts = [peaceLily];

    initInSeason(december);

    expect(plantNames()).toEqual(["Peace lily"]);
    expect(section().hidden).toBe(false);
  });

  test("says when the plant's season ends", () => {
    mockProducts = [peaceLily];

    initInSeason(december);

    expect(document.querySelector(".in-season-until")?.textContent).toBe(
      "In season until January",
    );
  });

  test("leaves out a seasonal plant outside its months", () => {
    mockProducts = [
      peaceLily,
      plant("spider-plant", 30, {
        name: "Spider plant",
        season: { seasonal: true, months: ["March", "April", "May"] },
      }),
    ];

    initInSeason(december);

    expect(plantNames()).toEqual(["Peace lily"]);
  });

  test("leaves out a seasonal plant that has sold out this month", () => {
    mockProducts = [
      plant("sold-out-lily", 55, {
        name: "Sold out lily",
        season: { seasonal: true, months: ["December"] },
        stock: { type: "restocked", status: "selling", count: 0 },
      }),
    ];

    initInSeason(december);

    expect(plantNames()).toEqual([]);
  });

  test("leaves out plants sold all year", () => {
    mockProducts = [plant("pothos", 25, { name: "Golden pothos" })];

    initInSeason(december);

    expect(plantNames()).toEqual([]);
  });

  test("shows only plants, not seasonal pots", () => {
    mockProducts = [
      pot("christmas-pot", 40, {
        name: "Christmas pot",
        season: { seasonal: true, months: ["December"] },
      }),
    ];

    initInSeason(december);

    expect(plantNames()).toEqual([]);
  });

  test("stays hidden when nothing is in season", () => {
    mockProducts = [peaceLily];

    initInSeason(july);

    expect(section().hidden).toBe(true);
    expect(plantNames()).toEqual([]);
  });

  test("hides itself again when the last plant goes out of season", () => {
    mockProducts = [peaceLily];
    initInSeason(december);

    initInSeason(july);

    expect(section().hidden).toBe(true);
    expect(plantNames()).toEqual([]);
  });

  test("does nothing on a page without the section", () => {
    document.body.innerHTML = "<main></main>";
    mockProducts = [peaceLily];

    expect(() => initInSeason(december)).not.toThrow();
  });
});
