// Johnson's EE-05 improvement: the easy-care filter (contract section 8).
//
// Answers "Which plants are easy for beginners?" in the FAQ with the plants that
// have careLevel "easy" and that shownAs says are in stock today, each linked to
// its care guide when it has one. It replaces a hand-written answer, so the list
// updates itself as stock and seasons change, and never names a plant Ama does
// not have. Without JavaScript, the answer in index.html points to Ask Ama.
import { listedProducts, priceFormat } from "./catalogue.ts";
import { careGuides } from "./data/care-guides.ts";
import { products } from "./data/products.ts";
import type { CareGuideGroup, Plant, Product } from "./data/types.ts";

// Easy plants a customer can buy today. "Out of stock" and "Back in [month]" are
// left out: a beginner should not be pointed at a plant they cannot take home.
export function easyCarePlants(
  products: readonly Product[],
  date: Date,
): Plant[] {
  return listedProducts(products, date)
    .filter(({ shown }) => shown === "in stock")
    .map(({ product }) => product)
    .filter(
      (product): product is Plant =>
        product.kind === "plant" && product.careLevel === "easy",
    );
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

function createLink(href: string, text: string): HTMLAnchorElement {
  const link = createElement("a", "", text);
  link.href = href;
  return link;
}

// Following a link only scrolls to a guide, so open it too. The guides share
// name="care-guide", so opening one closes any other.
function openGuide(group: CareGuideGroup): void {
  const guide = document.getElementById(`care-${group}`);
  if (guide instanceof HTMLDetailsElement) guide.open = true;
}

function createPlantItem(plant: Plant): HTMLLIElement {
  const item = createElement("li", "easy-care-item");
  const name = createElement("p", "easy-care-name", plant.name);
  name.append(
    " ",
    createElement("span", "price", priceFormat.format(plant.price)),
  );
  item.append(name);

  // No group means Ama has not written a guide for it yet (contract section 3)
  const group = plant.careGuideGroup;
  if (group) {
    const link = createLink(
      `#care-${group}`,
      `Read the ${careGuides[group].title} care guide`,
    );
    link.addEventListener("click", () => openGuide(group));
    item.append(link);
  }
  return item;
}

// today and allProducts default to the real date and list; tests pass their own
export function initEasyCare(
  today: Date = new Date(),
  allProducts: readonly Product[] = products,
): void {
  const answer = document.querySelector<HTMLElement>('[data-js="easy-care"]');
  if (!answer) return; // not on the home page

  const plants = easyCarePlants(allProducts, today);

  if (plants.length === 0) {
    const none = createElement(
      "p",
      "",
      "None of the easy plants are in stock right now. ",
    );
    none.append(
      createLink("#ask-ama", "Ask Ama"),
      " which one suits you, and she will tell you when it is back.",
    );
    answer.replaceChildren(none);
    return;
  }

  const list = createElement("ul", "easy-care-list");
  list.append(...plants.map(createPlantItem));

  const more = createElement("p", "", "Want more choice? ");
  more.append(
    createLink("shop.html?category=houseplants", "See all the houseplants"),
    ", or ",
    createLink("#ask-ama", "ask Ama"),
    " which suits your space.",
  );

  answer.replaceChildren(
    createElement(
      "p",
      "",
      "These plants are easy to look after, and Ama has them in stock now:",
    ),
    list,
    more,
  );
}
