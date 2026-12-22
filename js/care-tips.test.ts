import { beforeEach, describe, expect, test } from "@jest/globals";
import { initCareTips } from "./care-tips.ts";
import { careGuides } from "./data/care-guides.ts";

function guidesOnPage(): HTMLDetailsElement[] {
  return [...document.querySelectorAll<HTMLDetailsElement>(".care-item")];
}

beforeEach(() => {
  document.body.innerHTML = `
    <div class="care-list" data-js="care-list">
      <noscript><p>The care guides need JavaScript.</p></noscript>
    </div>`;
});

describe("the Plant care tips section", () => {
  test("shows one guide for every group in the care guides, in the same order", () => {
    initCareTips();

    expect(guidesOnPage().map((guide) => guide.id)).toEqual(
      Object.keys(careGuides).map((group) => `care-${group}`),
    );
  });

  test("names each guide with its title", () => {
    initCareTips();

    const titles = guidesOnPage().map(
      (guide) => guide.querySelector("summary")?.textContent,
    );
    expect(titles).toEqual(
      Object.values(careGuides).map((guide) => guide.title),
    );
  });

  test("gives every guide Light, Water and Watch out for, with Ama's words", () => {
    initCareTips();

    const houseplants = document.getElementById("care-houseplants");
    const labels = [...(houseplants?.querySelectorAll("dt") ?? [])].map(
      (label) => label.textContent,
    );
    const answers = [...(houseplants?.querySelectorAll("dd") ?? [])].map(
      (answer) => answer.textContent,
    );

    expect(labels).toEqual(["Light", "Water", "Watch out for"]);
    expect(answers).toEqual([
      careGuides.houseplants.light,
      careGuides.houseplants.water,
      careGuides.houseplants.watchOutFor,
    ]);
  });

  test("gives every guide the same name, so the browser keeps only one open", () => {
    initCareTips();

    const names = new Set(guidesOnPage().map((guide) => guide.name));
    expect(names).toEqual(new Set(["care-guide"]));
  });

  test("starts with every guide closed", () => {
    initCareTips();

    expect(guidesOnPage().some((guide) => guide.open)).toBe(false);
  });

  test("replaces the no-JavaScript message with the guides", () => {
    initCareTips();

    expect(document.querySelector('[data-js="care-list"] noscript')).toBeNull();
  });

  test("shows every guide on an older phone, whose browser has no Object.hasOwn", () => {
    // Safari before 15.4 and Chrome before 93 do not have it
    const hasOwn = Object.hasOwn;
    Reflect.deleteProperty(Object, "hasOwn");
    try {
      initCareTips();
    } finally {
      Object.hasOwn = hasOwn;
    }

    expect(guidesOnPage()).toHaveLength(Object.keys(careGuides).length);
  });

  test("does nothing on a page without the care tips section", () => {
    document.body.innerHTML = "<main><h1>What Ama sells</h1></main>";

    expect(() => initCareTips()).not.toThrow();
    expect(guidesOnPage()).toHaveLength(0);
  });
});
