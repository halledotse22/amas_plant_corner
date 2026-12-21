// What the page shows for a product (contract section 6). The page never chooses
// between a status, a count and the months itself: it asks shownAs, so both of
// our pages, and anything built on them, always agree.
import type { Month, Product } from "./types";

export type Shown = "in stock" | "out of stock" | `back in ${Month}` | "hidden";

// The months in calendar order, so "next month" can go round the year
export const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const satisfies readonly Month[];

// The month a date falls in, in Accra. Accra is on GMT all year, so UTC is Accra time.
export function monthOf(date: Date): Month {
  const month = months[date.getUTCMonth()];
  if (month === undefined) {
    throw new Error(`No month for ${date.toISOString()}`); // getUTCMonth is always 0 to 11
  }
  return month;
}

// The first of a product's months after the current one, going round the year.
// Sold in March and September: in July that is September, in October it is March.
// The months can be listed in any order.
export function nextOfMonths(listed: readonly Month[], current: Month): Month {
  const start = months.indexOf(current);
  for (let step = 1; step <= months.length; step += 1) {
    const candidate = months[(start + step) % months.length];
    if (candidate !== undefined && listed.includes(candidate)) return candidate;
  }
  // Never reached in practice: shownAs only asks for the next month when the
  // product is out of season now, so at least one of its months is still to come.
  // Kept so the function always returns a Month without an unchecked cast.
  return current;
}

// Checks in the contract's order and stops at the first that matches
export function shownAs(product: Product, month: Month): Shown {
  const { season, stock } = product;

  // 1. Sold and no longer stocked are never coming back, whatever the season
  if (stock.status === "sold" || stock.status === "noLongerStocked") {
    return "hidden";
  }

  // 2. Seasonal and outside its months: say when it is back
  if (season.seasonal && !season.months.includes(month)) {
    return `back in ${nextOfMonths(season.months, month)}`;
  }

  // 3. A one-off still in stock
  if (stock.type === "oneOff") return "in stock";

  // 4 and 5. Restocked and selling: the count decides
  return stock.count > 0 ? "in stock" : "out of stock";
}
