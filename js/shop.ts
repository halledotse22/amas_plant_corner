// Feature 3: the shop page lists what Ama sells, with a search box, a sort order
// and a tick box per category. Every choice is kept in the address
// (shop.html?category=pots&q=green&sort=price-low), so the home page's category
// cards can link straight to one category, the Back button works and a list can
// be shared. A category that does not exist is ignored, so the page is never blank.
//
// Everything comes from the shared data (docs/ee05-shared-contract.md):
// - a product's category comes from its kind (categoryOfKind), section 1
// - a product that breaks a rule a type cannot check is left out and logged, section 5
// - what each item shows (in stock, out of stock, back in a month, or hidden)
//   comes from shownAs, never from the page, section 6
import { listedProducts, priceFormat, type Listed } from "./catalogue.ts";
import { categories, categoryOfKind, products } from "./data/products.ts";
import type { CategoryId, Product } from "./data/types.ts";

const SITE_NAME = "Ama's Plant Corner";

// "Featured" (no sort) keeps Ama's own order from products.ts
type SortId = "price-low" | "price-high" | "name";

const sorters: Record<SortId, (a: Listed, b: Listed) => number> = {
  "price-low": (a, b) => a.product.price - b.product.price,
  "price-high": (a, b) => b.product.price - a.product.price,
  name: (a, b) => a.product.name.localeCompare(b.product.name, "en-GB"),
};

// What the visitor has chosen. An empty set of categories means all of them.
interface ShopState {
  categories: Set<CategoryId>;
  query: string;
  sort: SortId | null;
}

// Not Object.hasOwn: Safari before 15.4 and Chrome before 93 don't have it,
// and without it the shop drew nothing on those phones (EE-06 investigation).
// hasOwnProperty does the same check, so "toString" still isn't a category.
function isCategoryId(value: string | null): value is CategoryId {
  return (
    value !== null && Object.prototype.hasOwnProperty.call(categories, value)
  );
}

function isSortId(value: string | null): value is SortId {
  return value !== null && Object.prototype.hasOwnProperty.call(sorters, value);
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

function createProductCard({ product, shown }: Listed): HTMLLIElement {
  const card = createElement("li", "shop-item");

  const photo = createElement("img", "shop-item-photo");
  photo.src = product.image;
  photo.alt = product.alt;
  photo.width = 800;
  photo.height = 800;
  photo.loading = "lazy";

  // Halle's feature 7 (js/ask-about.ts) handles the click on every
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
    createElement("h2", "", product.name),
    createElement("p", "price", priceFormat.format(product.price)),
    stock,
  );
  const details = detailsOf(product);
  if (details) body.append(createElement("p", "shop-details", details));
  body.append(createElement("p", "", product.description), ask);

  card.append(photo, body);
  return card;
}

// What the address asks for. Unknown categories and sort orders are dropped.
function readAddress(): ShopState & { unknownCategory: boolean } {
  const params = new URLSearchParams(window.location.search);
  const requested = params.getAll("category");
  const chosen = requested.filter(isCategoryId);
  const sort = params.get("sort");
  return {
    categories: new Set(chosen),
    query: params.get("q") ?? "",
    sort: isSortId(sort) ? sort : null,
    unknownCategory: requested.length > chosen.length,
  };
}

// Puts the choices in the address. While typing, replace is true, so each
// letter doesn't add a step to the Back button.
function writeAddress(state: ShopState, replace = false): void {
  const address = new URL(window.location.href);
  address.search = "";
  for (const category of state.categories) {
    address.searchParams.append("category", category);
  }
  if (state.query.trim()) address.searchParams.set("q", state.query.trim());
  if (state.sort) address.searchParams.set("sort", state.sort);
  if (replace) {
    history.replaceState(null, "", address);
  } else {
    history.pushState(null, "", address);
  }
}

// A word matches if it is anywhere in the name or description, so "terra"
// finds terracotta and "pot" finds every pot. Every word must match.
function matchesSearch(product: Product, query: string): boolean {
  const text = `${product.name} ${product.description}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word));
}

// Every part of the page the shop needs, or null when one is missing
// (on the home page, for example). Checked with instanceof, so no `as` is needed.
function findShopPage() {
  const part = (name: string) => document.querySelector(`[data-js="${name}"]`);
  const heading = part("shop-heading");
  const grid = part("shop-grid");
  const status = part("shop-status");
  const search = part("shop-search");
  const sortSelect = part("shop-sort");
  const checksBox = part("shop-categories");
  const chips = part("shop-chips");
  const clear = part("shop-clear");
  const filters = part("shop-filters");
  const filtersCount = part("shop-filters-count");

  if (
    !(heading instanceof HTMLElement) ||
    !(grid instanceof HTMLElement) ||
    !(status instanceof HTMLElement) ||
    !(search instanceof HTMLInputElement) ||
    !(sortSelect instanceof HTMLSelectElement) ||
    !(checksBox instanceof HTMLElement) ||
    !(chips instanceof HTMLElement) ||
    !(clear instanceof HTMLButtonElement) ||
    !(filters instanceof HTMLDetailsElement) ||
    !(filtersCount instanceof HTMLElement)
  ) {
    return null;
  }
  return {
    heading,
    grid,
    status,
    search,
    sortSelect,
    checksBox,
    chips,
    clear,
    filters,
    filtersCount,
  };
}

// today and allProducts default to the real date and list; tests pass their own
export function initShop(
  today: Date = new Date(),
  allProducts: readonly Product[] = products,
): void {
  const page = findShopPage();
  if (!page) return; // not on the shop page
  const {
    heading,
    grid,
    status,
    search,
    sortSelect,
    checksBox,
    chips,
    clear,
    filters,
    filtersCount,
  } = page;

  const allHeading = heading.textContent;
  const allTitle = document.title;
  // Worked out once, so the problems are logged once, not on every change
  const listed = listedProducts(allProducts, today);
  const categoryOf = ({ product }: Listed): CategoryId =>
    categoryOfKind[product.kind];

  const address = readAddress();
  let state: ShopState = {
    categories: address.categories,
    query: address.query,
    sort: address.sort,
  };

  // One tick box per category, with how many items match the search so far
  const checks = new Map<
    CategoryId,
    { box: HTMLInputElement; count: HTMLSpanElement }
  >();
  for (const [category, { title }] of Object.entries(categories)) {
    if (!isCategoryId(category)) continue;
    const label = createElement("label", "shop-check");
    const box = createElement("input");
    box.type = "checkbox";
    box.value = category;
    const count = createElement("span", "shop-check-count");
    label.append(box, createElement("span", "", title), count);
    checksBox.append(label);
    checks.set(category, { box, count });
  }

  // On laptops the filters are a panel that is always open; on phones they fold away
  const wide = window.matchMedia("(min-width: 900px)");
  const syncFilterPanel = (): void => {
    if (wide.matches) filters.open = true;
  };
  syncFilterPanel();
  wide.addEventListener("change", syncFilterPanel);
  filters.addEventListener("toggle", syncFilterPanel);

  // A chip for one filter in use. Removing it moves focus to the search box,
  // since the chip itself is gone.
  const createChip = (
    text: string,
    label: string,
    onRemove: () => void,
  ): HTMLLIElement => {
    const item = createElement("li");
    const chip = createElement("button", "shop-chip", text);
    chip.type = "button";
    chip.setAttribute("aria-label", label);
    const cross = createElement("span", "shop-chip-x", "×");
    cross.setAttribute("aria-hidden", "true");
    chip.append(cross);
    chip.addEventListener("click", () => {
      onRemove();
      update();
      search.focus();
    });
    item.append(chip);
    return item;
  };

  const render = (): void => {
    // Controls follow the state, which matters after Back or Forward
    if (search.value !== state.query) search.value = state.query;
    sortSelect.value = state.sort ?? "";

    const searched = listed.filter(({ product }) =>
      matchesSearch(product, state.query),
    );
    for (const [category, { box, count }] of checks) {
      box.checked = state.categories.has(category);
      count.textContent = String(
        searched.filter((item) => categoryOf(item) === category).length,
      );
    }

    const shown = searched.filter(
      (item) =>
        state.categories.size === 0 || state.categories.has(categoryOf(item)),
    );
    if (state.sort) shown.sort(sorters[state.sort]);

    grid.replaceChildren();
    if (shown.length > 0) {
      const list = createElement("ul", "shop-list");
      list.append(...shown.map(createProductCard));
      grid.append(list);
    } else {
      const empty = createElement(
        "p",
        "shop-empty",
        "Nothing matches that. Try another word or clear the filters, or ",
      );
      empty.append(createAskAmaLink(), " if she has it.");
      grid.append(empty);
    }

    status.textContent = `${shown.length} ${shown.length === 1 ? "item" : "items"}`;

    // One chip per filter in use, each with a button to remove it
    chips.replaceChildren();
    for (const category of state.categories) {
      const { title } = categories[category];
      chips.append(
        createChip(title, `Remove filter: ${title}`, () => {
          state.categories.delete(category);
        }),
      );
    }
    const words = state.query.trim();
    if (words) {
      chips.append(
        createChip(`“${words}”`, `Clear the search for “${words}”`, () => {
          state.query = "";
        }),
      );
    }
    clear.hidden = chips.children.length === 0;
    filtersCount.hidden = state.categories.size === 0;
    filtersCount.textContent = String(state.categories.size);

    // With exactly one category chosen, the heading and tab title name it
    const [only] = state.categories;
    if (state.categories.size === 1 && only) {
      heading.textContent = categories[only].title;
      document.title = `${categories[only].title} | ${SITE_NAME}`;
    } else {
      heading.textContent = allHeading;
      document.title = allTitle;
    }
  };

  // Every change goes into the address, then the list is drawn again.
  // While typing, replace is true (see writeAddress).
  const update = (replace = false): void => {
    writeAddress(state, replace);
    render();
  };

  render();
  if (address.unknownCategory) {
    status.textContent = `We couldn't find that category, so here is everything Ama sells (${status.textContent}).`;
  }

  // Typing filters as you go
  search.addEventListener("input", () => {
    state.query = search.value;
    update(true);
  });

  sortSelect.addEventListener("change", () => {
    state.sort = isSortId(sortSelect.value) ? sortSelect.value : null;
    update();
  });

  checksBox.addEventListener("change", (event) => {
    const box = event.target;
    if (!(box instanceof HTMLInputElement) || !isCategoryId(box.value)) return;
    if (box.checked) {
      state.categories.add(box.value);
    } else {
      state.categories.delete(box.value);
    }
    update();
  });

  clear.addEventListener("click", () => {
    state = { ...state, categories: new Set(), query: "" };
    update();
    search.focus();
  });

  // Chrome treats a dropdown as keyboard-focused even after a click or tap, so the
  // focus ring would stay after every choice. Hide it while the mouse or a finger
  // was used last (a click anywhere, the "Sort by" label too), and show it again
  // as soon as a key is pressed, so keyboard users can always see where they are.
  document.addEventListener("pointerdown", () => {
    sortSelect.dataset.pointer = "true";
  });
  document.addEventListener("keydown", () => {
    delete sortSelect.dataset.pointer;
  });

  // Back and Forward change the address without reloading, so draw the list again
  window.addEventListener("popstate", () => {
    const fromAddress = readAddress();
    state = {
      categories: fromAddress.categories,
      query: fromAddress.query,
      sort: fromAddress.sort,
    };
    render();
  });
}
