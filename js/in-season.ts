// Halle's EE-05 improvement: "In season now". A home page section listing the
// seasonal plants Ama has in stock this month, worked out from each plant's
// months every time the page loads. It appears when a season starts and
// disappears when it ends, without anyone editing the page. When nothing is in
// season, the section stays hidden rather than showing an empty box.
import { listedProducts, priceFormat } from "./catalogue.ts";
import { monthOf, months } from "./data/availability.ts";
import { products } from "./data/products.ts";
import type { Month, Plant, Product, Season } from "./data/types.ts";

// A plant sold only in certain months: the only kind of product this section shows
type SeasonalPlant = Plant & { season: Extract<Season, { seasonal: true }> };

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

// The last month of the stretch the plant is in now, going round the year:
// sold November to January, in December that is January.
export function seasonEndsIn(listed: readonly Month[], current: Month): Month {
  const start = months.indexOf(current);
  let last = current;
  for (let step = 1; step < months.length; step += 1) {
    const next = months[(start + step) % months.length];
    if (next === undefined || !listed.includes(next)) break;
    last = next;
  }
  return last;
}

// A plant sold only in certain months
function isSeasonalPlant(product: Product): product is SeasonalPlant {
  return product.kind === "plant" && product.season.seasonal;
}

function createCard(plant: SeasonalPlant, month: Month): HTMLLIElement {
  const card = createElement("li", "shop-item");

  const photo = createElement("img", "shop-item-photo");
  photo.src = plant.image;
  photo.alt = plant.alt;
  photo.width = 800;
  photo.height = 800;
  photo.loading = "lazy";

  const body = createElement("div", "shop-item-body");
  body.append(
    createElement("h3", "", plant.name),
    createElement("p", "price", priceFormat.format(plant.price)),
  );
  const until = seasonEndsIn(plant.season.months, month);
  body.append(
    createElement("p", "in-season-until", `In season until ${until}`),
    createElement("p", "", plant.description),
  );

  card.append(photo, body);
  return card;
}

export function initInSeason(
  today: Date = new Date(),
  allProducts: readonly Product[] = products,
): void {
  const section = document.querySelector<HTMLElement>('[data-js="in-season"]');
  const list = document.querySelector<HTMLElement>(
    '[data-js="in-season-list"]',
  );
  if (!section || !list) return; // not on the home page

  const month = monthOf(today);
  // listedProducts leaves out products with problems (repeated ids too) and
  // hidden ones, the same way as the shop and the easy-care list. Of the rest,
  // keep the seasonal plants Ama has in stock now.
  const plants = listedProducts(allProducts, today)
    .filter(({ shown }) => shown === "in stock")
    .map(({ product }) => product)
    .filter(isSeasonalPlant);

  section.hidden = plants.length === 0;
  list.replaceChildren(...plants.map((plant) => createCard(plant, month)));
}
