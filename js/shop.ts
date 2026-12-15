// Feature 3: the shop page lists what Ama sells, one category at a time.
// shop.html?category=pots shows only pots. With no category, or one that does
// not exist, it shows every category, so the page is never blank.
//
// Everything on the page comes from js/data/products.ts. The shop never decides
// for itself whether something is for sale: shownAs (js/data/availability.ts)
// says "in stock", "out of stock", "back in March" or "hidden", and problemsWith
// (js/data/checks.ts) keeps a product with broken data off the page.
import { shownAs, monthOf, type Shown } from "./data/availability.ts";
import { problemsWith } from "./data/checks.ts";
import { categories, categoryOfKind, products } from "./data/products.ts";
import type { CategoryId, Product } from "./data/types.ts";

const SITE_NAME = "Ama's Plant Corner";

// What the status line calls the items in each category, as in "Showing 5 plants"
const itemWords: Record<CategoryId, [one: string, many: string]> = {
  houseplants: ["plant", "plants"],
  pots: ["pot", "pots"],
  soil: ["item", "items"],
};

const priceFormat = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
});

// A product the page can show, with what shownAs says about it
interface ShopItem {
  product: Product;
  shown: Exclude<Shown, "hidden">;
}

type HeadingLevel = 2 | 3;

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

function createAskAmaLink(): HTMLAnchorElement {
  const link = createElement("a", "", "ask Ama");
  link.href = "index.html#ask-ama";
  return link;
}

// "Nothing here right now, ask Ama", with "ask Ama" linking to the form
function showNothingHere(element: HTMLElement): void {
  element.textContent = "Nothing here right now, ";
  element.append(createAskAmaLink(), ".");
}

// The words on the label, with a capital letter: "In stock", "Back in March"
function labelFor(shown: ShopItem["shown"]): string {
  return shown.charAt(0).toUpperCase() + shown.slice(1);
}

// A class per kind of label, so CSS can colour them without reading the words
function labelClass(shown: ShopItem["shown"]): string {
  if (shown === "in stock") return "shop-stock shop-stock-in";
  if (shown === "out of stock") return "shop-stock shop-stock-out";
  return "shop-stock shop-stock-back";
}

// The details that belong to one kind of product, from their own fields:
// "12 cm wide, terracotta" for a pot, "3 kg" for soil. Nothing for the others.
function detailsFor(product: Product): string {
  switch (product.kind) {
    case "pot": {
      const parts = [`${product.widthCm} cm wide`, product.material];
      if (product.colour) parts.push(product.colour);
      return parts.join(", ");
    }
    case "soil":
      return `${product.amount.value} ${product.amount.unit}`;
    case "plant":
    case "accessory":
      return "";
  }
}

function createProductCard(
  { product, shown }: ShopItem,
  headingLevel: HeadingLevel,
): HTMLLIElement {
  const card = createElement("li", "shop-item");

  const photo = createElement("img", "shop-item-photo");
  photo.src = product.image;
  photo.alt = product.alt;
  photo.width = 800;
  photo.height = 800;
  photo.loading = "lazy";

  // Halle's feature 7 (js/ask-about.js) handles the click on every
  // data-js="ask-about" button, so the shop only has to render it.
  const ask = createElement(
    "button",
    "btn btn-outline shop-ask",
    "Ask about this",
  );
  ask.type = "button";
  ask.dataset.js = "ask-about";
  ask.dataset.product = product.name;
  ask.append(createElement("span", "visually-hidden", `: ${product.name}`));

  const body = createElement("div", "shop-item-body");
  body.append(
    createElement(`h${headingLevel}`, "", product.name),
    createElement("p", labelClass(shown), labelFor(shown)),
    createElement("p", "price", priceFormat.format(product.price)),
  );
  const details = detailsFor(product);
  if (details) body.append(createElement("p", "shop-item-details", details));
  body.append(createElement("p", "", product.description), ask);

  card.append(photo, body);
  return card;
}

function createProductList(
  items: ShopItem[],
  headingLevel: HeadingLevel,
): HTMLUListElement {
  const list = createElement("ul", "shop-list");
  list.append(...items.map((item) => createProductCard(item, headingLevel)));
  return list;
}

// Every product the page can show this month, in Ama's order. A product with
// broken data is left off and named in the console (CI should have caught it:
// npm run check:data), and a sold or no-longer-stocked product is hidden.
function shopItems(today: Date): ShopItem[] {
  const month = monthOf(today);
  const items: ShopItem[] = [];
  // problemsWith sees one product at a time, so a repeated id is checked here
  const seenIds = new Set<string>();

  for (const product of products) {
    const problems = problemsWith(product);
    if (seenIds.has(product.id)) {
      problems.push("another product already has this id");
    }
    seenIds.add(product.id);

    if (problems.length > 0) {
      console.error(
        `Left ${product.id} off the shop page: ${problems.join("; ")}`,
      );
      continue;
    }
    const shown = shownAs(product, month);
    if (shown !== "hidden") items.push({ product, shown });
  }

  return items;
}

function itemsIn(items: ShopItem[], category: CategoryId): ShopItem[] {
  return items.filter(
    ({ product }) => categoryOfKind[product.kind] === category,
  );
}

function isCategoryId(value: string | null): value is CategoryId {
  return value !== null && Object.hasOwn(categories, value);
}

// One category: the page heading is the category, so each item is an h2
function showCategory(
  category: CategoryId,
  items: ShopItem[],
  heading: HTMLElement,
  grid: HTMLElement,
  status: HTMLElement,
): number {
  const { title, intro } = categories[category];
  const inCategory = itemsIn(items, category);

  heading.textContent = title;
  document.title = `${title} | ${SITE_NAME}`;
  grid.append(createElement("p", "shop-intro", intro));

  if (inCategory.length > 0) {
    grid.append(createProductList(inCategory, 2));
  } else {
    showNothingHere(status);
  }
  return inCategory.length;
}

// Every category: each gets its own h2, so each item is an h3
function showAllCategories(items: ShopItem[], grid: HTMLElement): void {
  for (const [category, { title, intro }] of Object.entries(categories)) {
    if (!isCategoryId(category)) continue; // always true: categories is keyed by CategoryId
    const inCategory = itemsIn(items, category);
    const section = createElement("section", "shop-section");
    const sectionHeading = createElement("h2", "", title);
    sectionHeading.id = `shop-${category}`;
    section.setAttribute("aria-labelledby", sectionHeading.id);
    section.append(sectionHeading, createElement("p", "shop-intro", intro));

    if (inCategory.length > 0) {
      section.append(createProductList(inCategory, 3));
    } else {
      const empty = createElement("p", "shop-empty");
      showNothingHere(empty);
      section.append(empty);
    }

    grid.append(section);
  }
}

// The ?category= in the address, and the category it names (null for everything)
function categoryInAddress(): {
  requested: string | null;
  category: CategoryId | null;
} {
  const requested = new URLSearchParams(window.location.search).get("category");
  return { requested, category: isCategoryId(requested) ? requested : null };
}

// The four parts of shop.html the shop fills in. Either all of them are on the
// page, or none are (the home page), so the shop never half-runs.
interface ShopPage {
  heading: HTMLElement;
  filter: HTMLSelectElement;
  grid: HTMLElement;
  status: HTMLElement;
}

function findShopPage(): ShopPage | null {
  const heading = document.querySelector<HTMLElement>(
    '[data-js="shop-heading"]',
  );
  const filter = document.querySelector<HTMLSelectElement>(
    '[data-js="shop-filter"]',
  );
  const grid = document.querySelector<HTMLElement>('[data-js="shop-grid"]');
  const status = document.querySelector<HTMLElement>('[data-js="shop-status"]');
  if (!heading || !filter || !grid || !status) return null;
  return { heading, filter, grid, status };
}

export function initShop(): void {
  const page = findShopPage();
  if (!page) return; // not on the shop page
  const { heading, filter, grid, status } = page;

  const allHeading = heading.textContent;
  const allTitle = document.title;
  const items = shopItems(new Date());

  // Draws the list for one category, or for everything when category is null.
  // Returns how many items are on screen when it is one category.
  function show(category: CategoryId | null): number | null {
    grid.replaceChildren();
    status.replaceChildren();
    filter.value = category ?? "";

    if (category) return showCategory(category, items, heading, grid, status);

    heading.textContent = allHeading;
    document.title = allTitle;
    showAllCategories(items, grid);
    return null;
  }

  const { requested, category } = categoryInAddress();
  show(category);
  if (requested && !category) {
    status.textContent =
      "We couldn't find that category, so here is everything Ama sells.";
  }

  // Filtering in place keeps focus on the dropdown; the status line says what changed
  filter.addEventListener("change", () => {
    const chosen = isCategoryId(filter.value) ? filter.value : null;
    const address = new URL(window.location.href);
    if (chosen) {
      address.searchParams.set("category", chosen);
    } else {
      address.searchParams.delete("category");
    }
    history.pushState(null, "", address);

    const count = show(chosen);
    if (!chosen) {
      status.textContent = "Showing everything Ama sells.";
    } else if (count) {
      const [one, many] = itemWords[chosen];
      status.textContent = `Showing ${count} ${count === 1 ? one : many}.`;
    }
  });

  // Chrome treats a dropdown as keyboard-focused even after a click or tap, so the
  // focus ring would stay after every choice. Hide it only while the pointer is in use.
  filter.addEventListener("pointerdown", () => {
    filter.dataset.pointer = "true";
  });
  for (const type of ["keydown", "blur"] as const) {
    filter.addEventListener(type, () => {
      delete filter.dataset.pointer;
    });
  }

  // Back and Forward change the address without reloading, so draw the list again
  window.addEventListener("popstate", () => {
    show(categoryInAddress().category);
  });
}
