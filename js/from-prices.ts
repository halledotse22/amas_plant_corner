// The "From GH₵" price on each home page category card, worked out from the
// products, so it can't drift from what the shop actually sells. It uses the
// same list the shop shows (listedProducts), so the price on the card is always
// one the shop lists. A sold or hidden item never sets it. An item that is out
// of stock or out of season can, on purpose: the shop still shows it, labelled
// "Out of stock" or "Back in March", so the card and the shop agree.
import { listedProducts, priceFormat } from "./catalogue.ts";
import { categories, categoryOfKind, products } from "./data/products.ts";
import type { CategoryId } from "./data/types.ts";

function isCategoryId(value: string | undefined): value is CategoryId {
  return value !== undefined && Object.hasOwn(categories, value);
}

export function initFromPrices(today: Date = new Date()): void {
  const prices = document.querySelectorAll<HTMLElement>(
    '[data-js="from-price"]',
  );
  if (prices.length === 0) return; // not on the home page

  const listed = listedProducts(products, today);

  for (const price of prices) {
    const category = price.dataset.category;
    if (!isCategoryId(category)) continue;

    const inCategory = listed
      .filter(({ product }) => categoryOfKind[product.kind] === category)
      .map(({ product }) => product.price);
    // Nothing on sale in this category: leave the price hidden rather than show a wrong one
    if (inCategory.length === 0) continue;

    price.textContent = `From ${priceFormat.format(Math.min(...inCategory))}`;
    price.hidden = false;
  }
}
