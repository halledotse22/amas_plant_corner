// Feature 3: browse what Ama sells by category, on the same page.
//
// Without JavaScript the three category cards stay as they are. With it,
// each category title becomes a button. Choosing one shows that category's
// items beside the list, built from js/data/products.js.

import { categories, products } from "./data/products.js";

const priceFormat = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
  maximumFractionDigits: 0,
});

export function initShop() {
  const shop = document.querySelector('[data-js="shop"]');
  if (!shop) {
    return;
  }

  const list = shop.querySelector('[data-js="shop-categories"]');
  const panel = shop.querySelector('[data-js="shop-products"]');
  const title = shop.querySelector('[data-js="shop-title"]');
  const intro = shop.querySelector('[data-js="shop-intro"]');
  const items = shop.querySelector('[data-js="shop-items"]');
  const empty = shop.querySelector('[data-js="shop-empty"]');
  const status = shop.querySelector('[data-js="shop-status"]');
  const back = shop.querySelector('[data-js="shop-back"]');

  // Turn each category title into a button. The plain titles stay in the
  // HTML, so the cards still read correctly if this script never runs.
  for (const card of list.querySelectorAll("[data-category]")) {
    const heading = card.querySelector("h3");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shop-choose";
    button.dataset.category = card.dataset.category;
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-controls", panel.id);
    button.textContent = heading.textContent;
    heading.replaceChildren(button);
  }

  // One listener on the whole list (event delegation), so every category
  // button works, including any Ama adds to the HTML later.
  list.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-category]");
    if (button) {
      showCategory(button.dataset.category);
    }
  });

  back.addEventListener("click", () => {
    const chosen = list.querySelector('[aria-pressed="true"]');
    shop.classList.remove("is-browsing");
    panel.hidden = true;
    setPressed(null);
    status.textContent = "";
    chosen?.focus();
  });

  function showCategory(name) {
    const category = categories[name];
    if (!category) {
      return;
    }

    const chosen = products.filter((product) => product.category === name);

    title.textContent = category.title;
    intro.textContent = category.intro;
    items.replaceChildren(...chosen.map(buildItem));
    empty.hidden = chosen.length > 0;

    setPressed(name);
    panel.hidden = false;
    shop.classList.add("is-browsing");

    // Screen readers hear what changed, while focus stays on the button.
    status.textContent =
      chosen.length === 1
        ? `Showing 1 item in ${category.title}`
        : `Showing ${chosen.length} items in ${category.title}`;
  }

  function setPressed(name) {
    for (const button of list.querySelectorAll("button[data-category]")) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.category === name),
      );
    }
  }
}

// One item card. Everything from the data goes in with textContent or as an
// attribute value, never as HTML.
function buildItem(product) {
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

  const name = document.createElement("h4");
  name.textContent = product.name;

  const description = document.createElement("p");
  description.textContent = product.description;

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = priceFormat.format(product.price);

  // Feature 7: "Ask about this". Clicks are handled in js/ask-about.js.
  // The hidden part names the item, so screen readers don't hear five
  // identical "Ask about this" buttons.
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
