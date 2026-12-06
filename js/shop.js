// Feature 3: the shop page lists what Ama sells, one category at a time.
// shop.html?category=pots shows only pots. With no category, or one that does
// not exist, it shows every category, so the page is never blank.
import { categories, products } from "./data/products.js";

// 0244 000 000 is the placeholder number from the brief, as in index.html
const WHATSAPP_NUMBER = "233244000000";
const SITE_NAME = "Ama's Plant Corner";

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
  photo.height = 600;
  photo.loading = "lazy";

  const message = `Hello Ama, I'm interested in the ${product.name}.`;
  const ask = createElement("a", "btn btn-outline", "Ask Ama about this");
  ask.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  ask.target = "_blank";
  ask.rel = "noopener noreferrer";
  ask.append(
    createElement(
      "span",
      "visually-hidden",
      ` (${product.name}, opens WhatsApp)`,
    ),
  );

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

// The tabs are ordinary links; the one for the category on screen is marked current
function markCurrentTab(tabs, category) {
  for (const link of tabs.querySelectorAll("a")) {
    const linkCategory = new URL(link.href).searchParams.get("category");
    if (linkCategory === category) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

export function initShop() {
  const heading = document.querySelector('[data-js="shop-heading"]');
  const tabs = document.querySelector('[data-js="shop-tabs"]');
  const grid = document.querySelector('[data-js="shop-grid"]');
  const status = document.querySelector('[data-js="shop-status"]');
  if (!heading || !tabs || !grid || !status) return; // not on the shop page

  const requested = new URLSearchParams(window.location.search).get("category");
  const category = Object.hasOwn(categories, requested) ? requested : null;

  markCurrentTab(tabs, category);

  if (category) {
    showCategory(category, heading, grid, status);
    return;
  }

  showAllCategories(grid);
  if (requested) {
    status.textContent =
      "We couldn't find that category, so here is everything Ama sells.";
  }
}
