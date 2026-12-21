// Feature 4: the "Plant care tips" section on the home page, built from Ama's
// care guides in js/data/care-guides.ts instead of being typed into index.html.
// A guide changes in one place, and the page can never show half a guide: the
// type only allows complete ones.
//
// Each guide is a <details> with the same three parts (Light, Water, Watch out for),
// so customers can compare plants at a glance. name="care-guide" opens one guide
// at a time; browsers without support for name on <details> simply let several
// open at once, so nothing breaks.
import { careGuides } from "./data/care-guides.ts";
import type { CareGuide, CareGuideGroup } from "./data/types.ts";

// The three parts of every guide, in the order they are shown
const facts: { key: keyof Omit<CareGuide, "title">; label: string }[] = [
  { key: "light", label: "Light" },
  { key: "water", label: "Water" },
  { key: "watchOutFor", label: "Watch out for" },
];

// The class each part had in the hand-written page, so the CSS (and its icons) still apply
const factClass: Record<(typeof facts)[number]["key"], string> = {
  light: "care-fact-light",
  water: "care-fact-water",
  watchOutFor: "care-fact-watch",
};

// Object.entries gives every key as a plain string. This checks it really is a
// group, so the page only links ids that other code can rely on (care-<group>).
// Not Object.hasOwn: Safari before 15.4 and Chrome before 93 don't have it.
function isCareGuideGroup(value: string): value is CareGuideGroup {
  return Object.prototype.hasOwnProperty.call(careGuides, value);
}

function createElement<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  className = "",
  text = "",
): HTMLElementTagNameMap[Tag] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

// One guide. Its id (care-houseplants, care-succulents-cacti, ...) lets other
// parts of the site link straight to it.
function createGuide(
  group: CareGuideGroup,
  guide: CareGuide,
): HTMLDetailsElement {
  const details = createElement("details", "care-item");
  details.name = "care-guide";
  details.id = `care-${group}`;

  const summary = createElement("summary", "care-summary");
  summary.append(createElement("span", "care-title", guide.title));

  const list = createElement("dl", "care-content care-facts");
  for (const { key, label } of facts) {
    const fact = createElement("div", `care-fact ${factClass[key]}`);
    fact.append(
      createElement("dt", "", label),
      createElement("dd", "", guide[key]),
    );
    list.append(fact);
  }

  details.append(summary, list);
  return details;
}

export function initCareTips(): void {
  const container = document.querySelector<HTMLElement>(
    '[data-js="care-list"]',
  );
  if (!container) return; // not on the home page

  const guides: HTMLDetailsElement[] = [];
  for (const [group, guide] of Object.entries(careGuides)) {
    if (isCareGuideGroup(group)) guides.push(createGuide(group, guide));
  }
  container.replaceChildren(...guides);
}
