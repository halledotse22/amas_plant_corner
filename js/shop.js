// Feature 3: shop.html lists what Ama sells, one category at a time.
//
// The category comes from the address (shop.html?category=pots), so the
// Back button works and a category can be shared. With no category, or one
// that doesn't exist, it shows all three, so the page is never blank.
// On index.html none of the shop hooks exist, so initShop() does nothing.

import { categories, products } from "./data/products.js";

const siteName = "Ama's Plant Corner";

// GH₵30 for whole cedis, GH₵12.50 when there are pesewas
const priceFormat = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
  trailingZeroDisplay: "stripIfInteger",
});

export function initShop() {
  const heading = document.querySelector('[data-js="shop-heading"]');
  const tabs = document.querySelector('[data-js="shop-tabs"]');
  const grid = document.querySelector('[data-js="shop-grid"]');
  const status = document.querySelector('[data-js="shop-status"]');
  if (!heading || !tabs || !grid || !status) {
    return; // not on the shop page
  }

  // Only trust a category that's in the list. Anything else typed into the
  // address (?category=xyz) shows everything instead of a blank page.
  const asked = new URLSearchParams(window.location.search).get("category");
  const category =
    asked !== null && Object.hasOwn(categories, asked) ? asked : null;

  markCurrentTab(tabs, category);

  if (category) {
    // One category: the page heading is the category, so each item is an h2
    const { title, intro } = categories[category];
    heading.textContent = title;
    document.title = `${title} | ${siteName}`;
    grid.replaceChildren(introFor(intro), listOrEmpty(category, "h2"));
    return;
  }

  // Everything: each category gets its own h2, so each item is an h3
  grid.replaceChildren(...Object.keys(categories).map(buildSection));
  if (asked !== null) {
    status.textContent =
      "We couldn't find that category, so here is everything Ama sells.";
  }
}

// The tabs are ordinary links. The one for the category on screen is marked
// as the current page ("Everything" has no category, so it matches null).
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

function buildSection(category) {
  const { title, intro } = categories[category];
  const section = document.createElement("section");
  section.className = "shop-section";
  section.setAttribute("aria-labelledby", `shop-${category}`);

  const heading = document.createElement("h2");
  heading.id = `shop-${category}`;
  heading.textContent = title;

  section.append(heading, introFor(intro), listOrEmpty(category, "h3"));
  return section;
}

function introFor(text) {
  const intro = document.createElement("p");
  intro.className = "shop-intro";
  intro.textContent = text;
  return intro;
}

// The category's items, or "Nothing here right now, ask Ama" if it has none
function listOrEmpty(category, itemHeading) {
  const chosen = products.filter((product) => product.category === category);

  if (chosen.length === 0) {
    const empty = document.createElement("p");
    empty.className = "shop-empty";
    const link = document.createElement("a");
    link.href = "index.html#ask-ama";
    link.textContent = "ask Ama";
    empty.append("Nothing here right now, ", link, ".");
    return empty;
  }

  const list = document.createElement("ul");
  list.className = "shop-items";
  list.append(...chosen.map((product) => buildItem(product, itemHeading)));
  return list;
}

// One item. Everything from the data goes in with textContent, never as HTML.
function buildItem(product, itemHeading) {
  const item = document.createElement("li");
  item.className = "shop-item";

  const photo = document.createElement("img");
  photo.className = "shop-item-photo";
  photo.src = product.image;
  photo.alt = product.alt;
  photo.width = 800;
  photo.height = 800;
  photo.loading = "lazy";
  photo.decoding = "async";

  const name = document.createElement(itemHeading);
  name.textContent = product.name;

  const description = document.createElement("p");
  description.textContent = product.description;

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = priceFormat.format(product.price);

  // Feature 7: "Ask about this". Clicks are handled in js/ask-about.js, and
  // CSS only shows the button once that file is running.
  // The hidden part names the item, so screen readers don't hear identical
  // "Ask about this" buttons.
  const ask = document.createElement("button");
  ask.type = "button";
  ask.className = "btn btn-outline shop-ask";
  ask.dataset.js = "ask-about";
  ask.dataset.product = product.name;
  const which = document.createElement("span");
  which.className = "visually-hidden";
  which.textContent = `: ${product.name}`;
  ask.append("Ask about this", which);

  item.append(photo, name, description, price, ask);
  return item;
}
