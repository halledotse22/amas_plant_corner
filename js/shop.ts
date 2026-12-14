// Feature 3: the shop page lists what Ama sells, one category at a time.
// shop.html?category=pots shows only pots. With no category, or one that does
// not exist, it shows every category, so the page is never blank.
//
// Everything comes from the shared data (docs/ee05-shared-contract.md):
// - a product's category comes from its kind (categoryOfKind), section 1
// - a product that breaks a rule a type cannot check is left out and logged, section 5
// - what each item shows (in stock, out of stock, back in a month, or hidden)
//   comes from shownAs, never from the page, section 6
import { monthOf, shownAs, type Shown } from "./data/availability.ts";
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

// A product the page can show, with the label shownAs gave it
interface Listed {
  product: Product;
  shown: Exclude<Shown, "hidden">;
}

// The products on the page this month: not hidden by shownAs, and with no
// problems. A product with problems is left out, and the console says why.
function listedProducts(products: readonly Product[], date: Date): Listed[] {
  const month = monthOf(date);
  const seenIds = new Set<string>();
  const listed: Listed[] = [];

  for (const product of products) {
    const problems = problemsWith(product);
    if (seenIds.has(product.id)) {
      problems.push("another product already has this id");
    }
    seenIds.add(product.id);

    if (problems.length > 0) {
      console.error(
        `Left "${product.id}" out of the shop: ${problems.join("; ")}`,
      );
      continue;
    }

    const shown = shownAs(product, month);
    if (shown !== "hidden") listed.push({ product, shown });
  }
  return listed;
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

// The size of a pot or the amount of soil, from their own fields (contract section 7)
function detailsOf(product: Product): string | null {
  switch (product.kind) {
    case "pot":
      return `${product.widthCm} cm wide, ${product.material}`;
    case "soil":
      return `${product.amount.value} ${product.amount.unit}`;
    case "plant":
    case "accessory":
      return null;
  }
}

// "back in March" from shownAs becomes "Back in March" on the page
function stockLabel(shown: Listed["shown"]): string {
  return shown.charAt(0).toUpperCase() + shown.slice(1);
}

// Lets CSS colour the label: only "in stock" can be bought today
function stockTone(shown: Listed["shown"]): string {
  if (shown === "in stock") return "in";
  if (shown === "out of stock") return "out";
  return "back";
}

function createProductCard(
  { product, shown }: Listed,
  headingTag: "h2" | "h3",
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

  const stock = createElement("p", "shop-stock", stockLabel(shown));
  stock.dataset.stock = stockTone(shown);

  const body = createElement("div", "shop-item-body");
  body.append(
    createElement(headingTag, "", product.name),
    createElement("p", "price", priceFormat.format(product.price)),
    stock,
  );
  const details = detailsOf(product);
  if (details) body.append(createElement("p", "shop-details", details));
  body.append(createElement("p", "", product.description), ask);

  card.append(photo, body);
  return card;
}

function createProductList(
  items: readonly Listed[],
  headingTag: "h2" | "h3",
): HTMLUListElement {
  const list = createElement("ul", "shop-list");
  list.append(...items.map((item) => createProductCard(item, headingTag)));
  return list;
}

function isCategoryId(value: string | null): value is CategoryId {
  return value !== null && Object.hasOwn(categories, value);
}

// The ?category= in the address, and the category it names (null for everything)
function categoryInAddress(): {
  requested: string | null;
  category: CategoryId | null;
} {
  const requested = new URLSearchParams(window.location.search).get("category");
  return { requested, category: isCategoryId(requested) ? requested : null };
}

export function initShop(): void {
  const heading = document.querySelector<HTMLElement>(
    '[data-js="shop-heading"]',
  );
  const filter = document.querySelector<HTMLSelectElement>(
    '[data-js="shop-filter"]',
  );
  const grid = document.querySelector<HTMLElement>('[data-js="shop-grid"]');
  const status = document.querySelector<HTMLElement>('[data-js="shop-status"]');
  if (!heading || !filter || !grid || !status) return; // not on the shop page

  const allHeading = heading.textContent;
  const allTitle = document.title;
  // Worked out once, so the problems are logged once, not on every filter change
  const listed = listedProducts(products, new Date());

  const itemsIn = (category: CategoryId): Listed[] =>
    listed.filter(({ product }) => categoryOfKind[product.kind] === category);

  // One category: the page heading is the category, so each item is an h2.
  // Returns how many items are on screen.
  const showCategory = (category: CategoryId): number => {
    const { title, intro } = categories[category];
    const items = itemsIn(category);

    heading.textContent = title;
    document.title = `${title} | ${SITE_NAME}`;
    grid.append(createElement("p", "shop-intro", intro));

    if (items.length > 0) {
      grid.append(createProductList(items, "h2"));
    } else {
      showNothingHere(status);
    }
    return items.length;
  };

  // Every category: each gets its own h2, so each item is an h3
  const showAllCategories = (): void => {
    // categories is a Record over every CategoryId, so its keys are all CategoryIds
    for (const category of Object.keys(categories) as CategoryId[]) {
      const { title, intro } = categories[category];
      const items = itemsIn(category);
      const section = createElement("section", "shop-section");
      const sectionHeading = createElement("h2", "", title);
      sectionHeading.id = `shop-${category}`;
      section.setAttribute("aria-labelledby", sectionHeading.id);
      section.append(sectionHeading, createElement("p", "shop-intro", intro));

      if (items.length > 0) {
        section.append(createProductList(items, "h3"));
      } else {
        const empty = createElement("p", "shop-empty");
        showNothingHere(empty);
        section.append(empty);
      }

      grid.append(section);
    }
  };

  // Draws the list for one category, or for everything when category is null.
  // Returns how many items are on screen when it is one category.
  const show = (category: CategoryId | null): number | null => {
    grid.replaceChildren();
    status.replaceChildren();
    filter.value = category ?? "";

    if (category) return showCategory(category);

    heading.textContent = allHeading;
    document.title = allTitle;
    showAllCategories();
    return null;
  };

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
  for (const type of ["keydown", "blur"]) {
    filter.addEventListener(type, () => {
      delete filter.dataset.pointer;
    });
  }

  // Back and Forward change the address without reloading, so draw the list again
  window.addEventListener("popstate", () => {
    show(categoryInAddress().category);
  });
}
