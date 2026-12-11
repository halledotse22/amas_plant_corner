// Feature 3: the shop page lists what Ama sells, one category at a time.
// shop.html?category=pots shows only pots. With no category, or one that does
// not exist, it shows every category, so the page is never blank.
import { categories, products } from "./data/products.js";

const SITE_NAME = "Ama's Plant Corner";

// What the status line calls the items in each category, as in "Showing 5 plants"
const itemWords = {
  houseplants: ["plant", "plants"],
  pots: ["pot", "pots"],
  soil: ["item", "items"],
};

const priceFormat = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
});

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createAskAmaLink() {
  const link = createElement("a", "", "ask Ama");
  link.href = "index.html#ask-ama";
  return link;
}

// "Nothing here right now, ask Ama", with "ask Ama" linking to the form
function showNothingHere(element) {
  element.textContent = "Nothing here right now, ";
  element.append(createAskAmaLink(), ".");
}

function createProductCard(product, headingLevel) {
  const card = createElement("li", "shop-item");

  const photo = document.createElement("img");
  photo.className = "shop-item-photo";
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
    createElement("p", "price", priceFormat.format(product.price)),
    createElement("p", "", product.description),
    ask,
  );

  card.append(photo, body);
  return card;
}

function createProductList(items, headingLevel) {
  const list = createElement("ul", "shop-list");
  list.append(
    ...items.map((product) => createProductCard(product, headingLevel)),
  );
  return list;
}

function productsIn(category) {
  return products.filter((product) => product.category === category);
}

// One category: the page heading is the category, so each item is an h2
function showCategory(category, heading, grid, status) {
  const { title, intro } = categories[category];
  const items = productsIn(category);

  heading.textContent = title;
  document.title = `${title} | ${SITE_NAME}`;
  grid.append(createElement("p", "shop-intro", intro));

  if (items.length > 0) {
    grid.append(createProductList(items, 2));
  } else {
    showNothingHere(status);
  }
  return items.length;
}

// Every category: each gets its own h2, so each item is an h3
function showAllCategories(grid) {
  for (const [category, { title, intro }] of Object.entries(categories)) {
    const items = productsIn(category);
    const section = createElement("section", "shop-section");
    const heading = createElement("h2", "", title);
    heading.id = `shop-${category}`;
    section.setAttribute("aria-labelledby", heading.id);
    section.append(heading, createElement("p", "shop-intro", intro));

    if (items.length > 0) {
      section.append(createProductList(items, 3));
    } else {
      const empty = createElement("p", "shop-empty");
      showNothingHere(empty);
      section.append(empty);
    }

    grid.append(section);
  }
}

// The ?category= in the address, and the category it names (null for everything)
function categoryInAddress() {
  const requested = new URLSearchParams(window.location.search).get("category");
  const category = Object.hasOwn(categories, requested) ? requested : null;
  return { requested, category };
}

export function initShop() {
  const heading = document.querySelector('[data-js="shop-heading"]');
  const filter = document.querySelector('[data-js="shop-filter"]');
  const grid = document.querySelector('[data-js="shop-grid"]');
  const status = document.querySelector('[data-js="shop-status"]');
  if (!heading || !filter || !grid || !status) return; // not on the shop page

  const allHeading = heading.textContent;
  const allTitle = document.title;

  // Draws the list for one category, or for everything when category is null.
  // Returns how many items are on screen when it is one category.
  function show(category) {
    grid.replaceChildren();
    status.replaceChildren();
    filter.value = category ?? "";

    if (category) return showCategory(category, heading, grid, status);

    heading.textContent = allHeading;
    document.title = allTitle;
    showAllCategories(grid);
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
    const chosen = filter.value || null;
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
    } else if (count > 0) {
      const [one, many] = itemWords[chosen] ?? ["item", "items"];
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
