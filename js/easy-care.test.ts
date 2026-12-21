// Tests for Johnson's js/easy-care.ts (PR #49, his EE-05 improvement): the FAQ
// answer that names the easy plants Ama has in stock today.
//
// easyCarePlants takes the products and the date, so its tests pass their own.
// initEasyCare reads the shop's products and today's date itself, so its tests fix
// the clock (the one thing the code does not control) and use the placeholder
// products in js/data/products.ts. Its header says which states they include.
import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { easyCarePlants, initEasyCare } from "./easy-care.ts";
import type { Plant, Pot, Product } from "./data/types.ts";

// 17 December 2026, mid-morning in Accra
const december = new Date("2026-12-17T10:00:00Z");

// An easy plant in stock all year; each test changes only what it is about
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

const pot: Pot = {
  id: "test-pot",
  kind: "pot",
  name: "Test pot",
  price: 15,
  description: "A pot made up for the tests.",
  image: "images/products/test-pot.jpg",
  alt: "A plain test pot",
  season: { seasonal: false },
  stock: { type: "restocked", status: "selling", count: 3 },
  widthCm: 12,
  material: "terracotta",
};

function namesOf(products: readonly Product[]): string[] {
  return products.map(({ name }) => name);
}

describe("easyCarePlants", () => {
  test("keeps an easy plant that is in stock", () => {
    const plants = easyCarePlants([plant({ name: "Easy one" })], december);

    expect(namesOf(plants)).toEqual(["Easy one"]);
  });

  test("leaves out a plant that needs particular care", () => {
    const plants = easyCarePlants(
      [plant({ careLevel: "particular" })],
      december,
    );

    expect(plants).toEqual([]);
  });

  test("leaves out an easy plant with none left", () => {
    const none = plant({
      stock: { type: "restocked", status: "selling", count: 0 },
    });

    const plants = easyCarePlants([none], december);

    expect(plants).toEqual([]);
  });

  test("leaves out an easy plant that is out of season", () => {
    const spring = plant({ season: { seasonal: true, months: ["March"] } });

    const plants = easyCarePlants([spring], december);

    expect(plants).toEqual([]);
  });

  test("leaves out products that are not plants", () => {
    const plants = easyCarePlants([pot], december);

    expect(plants).toEqual([]);
  });
});

describe("initEasyCare", () => {
  afterEach(() => {
    jest.useRealTimers();
    document.body.replaceChildren();
  });

  // The FAQ answer, and one care guide for the links to open
  function showFaq(): HTMLElement {
    document.body.innerHTML = `
      <div data-js="easy-care">Ask Ama which plants are easy.</div>
      <details id="care-houseplants"><summary>Houseplants</summary></details>`;
    const answer = document.querySelector<HTMLElement>('[data-js="easy-care"]');
    if (!answer)
      throw new Error("The FAQ answer is missing from the test page");
    return answer;
  }

  test("names the easy plants in stock today and not the others", () => {
    jest.useFakeTimers().setSystemTime(december);
    const answer = showFaq();

    initEasyCare();

    const names = [...answer.querySelectorAll(".easy-care-name")].map(
      (name) => name.firstChild?.textContent,
    );
    // Golden pothos is easy and in stock; spider plant is easy but back in March;
    // peace lily is in stock but particular
    expect(names).toContain("Golden pothos");
    expect(names).not.toContain("Spider plant");
    expect(names).not.toContain("Peace lily");
  });

  test("opens the plant's care guide when its link is followed", () => {
    jest.useFakeTimers().setSystemTime(december);
    const answer = showFaq();
    initEasyCare();
    const link = answer.querySelector<HTMLAnchorElement>(
      'a[href="#care-houseplants"]',
    );

    link?.click();

    expect(document.querySelector("details")?.open).toBe(true);
  });
});
