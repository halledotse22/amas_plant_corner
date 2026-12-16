// What any page can show from the shared data (docs/ee05-shared-contract.md),
// so the shop and the home page leave out the same products for the same reasons.
import { monthOf, shownAs, type Shown } from "./data/availability.ts";
import { problemsWith } from "./data/checks.ts";
import type { Product } from "./data/types.ts";

export const priceFormat = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
});

// A product the page can show, with the label shownAs gave it
export interface Listed {
  product: Product;
  shown: Exclude<Shown, "hidden">;
}

// The products a page can show on this date: not hidden by shownAs (section 6),
// and with no problems (section 5). A product with problems is left out, and the
// console says which and why. Takes the whole list, so a repeated id is caught.
export function listedProducts(
  products: readonly Product[],
  date: Date,
): Listed[] {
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
        `Left "${product.id}" out of the page: ${problems.join("; ")}`,
      );
      continue;
    }

    const shown = shownAs(product, month);
    if (shown !== "hidden") listed.push({ product, shown });
  }
  return listed;
}
