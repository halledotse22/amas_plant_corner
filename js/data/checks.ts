// The rules a type cannot check (contract section 5). A type can say "this is a
// number", but not "above 0" or "a whole number". Each function returns a list of
// problems, in plain words; an empty list means the data is fine.
//
// They run in two places:
// - in `npm run check` (scripts/check-data.ts), so CI fails on a bad product
//   before customers ever see it
// - on the page, as a backup: a product with problems is left out, and the page
//   logs which product and why
import type { Product } from "./types";

// True for text that is empty or only spaces, which would show as a blank on the page
function isBlank(text: string): boolean {
  return text.trim() === "";
}

export function problemsWith(product: Product): string[] {
  const problems: string[] = [];

  // Written as !(price > 0), not price <= 0, so NaN is rejected too (NaN <= 0 is false)
  if (!(product.price > 0)) {
    problems.push(
      `price must be above 0 (there are no free items), not ${product.price}`,
    );
  }

  // Every product needs these on its card; an empty alt is a photo with no description
  for (const field of ["name", "description", "image", "alt"] as const) {
    if (isBlank(product[field])) {
      problems.push(`${field} must not be empty`);
    }
  }

  if (
    product.stock.type === "restocked" &&
    product.stock.status === "selling"
  ) {
    const { count } = product.stock;
    if (!Number.isInteger(count) || count < 0) {
      problems.push(`count must be a whole number, 0 or more, not ${count}`);
    }
  }

  // The checks that belong to one kind of product
  switch (product.kind) {
    case "pot":
      if (isBlank(product.material)) {
        problems.push("material must not be empty");
      }
      // !(x > 0) rejects NaN as well as 0 and below, like the price check
      if (!(product.widthCm > 0)) {
        problems.push(`widthCm must be above 0, not ${product.widthCm}`);
      }
      break;
    case "soil":
      // !(x > 0) rejects NaN as well as 0 and below, like the price check
      if (!(product.amount.value > 0)) {
        problems.push(
          `amount must be above 0, not ${product.amount.value} ${product.amount.unit}`,
        );
      }
      break;
    case "plant":
    case "accessory":
      break; // nothing a type cannot already check
  }

  return problems;
}

// Every product's problems, plus the one rule that needs the whole list: no two
// products share an id (the id also names the photo, images/products/<id>.jpg).
export function problemsInList(products: readonly Product[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();

  for (const product of products) {
    for (const problem of problemsWith(product)) {
      problems.push(`${product.id}: ${problem}`);
    }
    if (seen.has(product.id)) {
      problems.push(`${product.id}: another product already has this id`);
    }
    seen.add(product.id);
  }

  return problems;
}
