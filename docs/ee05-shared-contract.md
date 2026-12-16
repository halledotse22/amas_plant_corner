# EE-05 Shared Contract: Ama's Plant Corner data

**For:** Halle and Johnson
**Status:** Proposed. Agreed in our discussion; approving this pull request confirms it.

## Why this exists

We are each moving the site to TypeScript on our own branch, with the page driven by the data. The brief says "two different descriptions of the same plant will not merge cleanly", so we agree the shape of the data here before either of us builds. How each of us writes the pages, the shop and the improvement is still up to us.

The reasons behind each decision are in our combined Activity 1 answers. This file is the part the code has to follow.

## 1. What Ama sells

- **Four kinds of product:** `"plant"`, `"pot"`, `"soil"` and `"accessory"`. Soil and accessories are two kinds because soil always has an amount and accessories never do.
- **Care guides** are not products. Customers read them; they have no price and no stock.
- **Two separate questions apply to every product:**
  - When is it sold? Year-round, or seasonal with its months.
  - How many can exist? Restocked, or a one-off.
- A product can be seasonal **and** a one-off, and any kind can be a one-off, including a pot.

### Kinds and shop categories

The shop keeps its three categories and its links (`shop.html?category=houseplants`, `pots`, `soil`). The category is worked out from the kind, so it is no longer stored on each product. `categoryOfKind` in `products.ts` holds this table, so both pages use the same rule:

| Kind | Shop category |
| --- | --- |
| `plant` | `houseplants` |
| `pot` | `pots` |
| `soil` | `soil` (Soil & Accessories) |
| `accessory` | `soil` (Soil & Accessories) |

## 2. Files

```text
js/data/types.ts         the types in section 3, copied exactly
js/data/care-guides.ts   the care guides (section 4)
js/data/products.ts      every product, replacing js/data/products.js
js/data/checks.ts        problemsWith(): the rules a type cannot check (section 5)
js/data/availability.ts  shownAs(): what the page shows for a product (section 6)
```

These five files are shared. Neither of us changes them on our own branch. A change is agreed first and goes in its own small pull request.

## 3. The types

```ts
// js/data/types.ts

export type Month =
  | "January" | "February" | "March" | "April" | "May" | "June"
  | "July" | "August" | "September" | "October" | "November" | "December";

export type CareGuideGroup = "houseplants" | "succulents-cacti" | "tropical" | "outdoor";

// The shop page's three categories. A product's category comes from its kind
// (categoryOfKind in products.ts), never from a field of its own.
export type CategoryId = "houseplants" | "pots" | "soil";

export interface Category {
  title: string;
  intro: string;
}

export interface CareGuide {
  title: string;
  light: string;
  water: string;
  watchOutFor: string;
}

// When is it sold?
export type Season =
  | { seasonal: false }
  | { seasonal: true; months: [Month, ...Month[]] };

// How many can exist?
export type Stock =
  | { type: "restocked"; status: "selling"; count: number }
  | { type: "restocked"; status: "noLongerStocked" }
  | { type: "oneOff"; status: "inStock" | "sold" };

interface ProductBase {
  id: string; // lower case with hyphens; the photo is images/products/<id>.jpg
  name: string;
  price: number; // cedis, above 0, no symbol; the page formats it
  description: string;
  image: string;
  alt: string; // always comes with the image
  season: Season;
  stock: Stock;
}

export interface Plant extends ProductBase {
  kind: "plant";
  careLevel: "easy" | "particular";
  careGuideGroup?: CareGuideGroup; // missing means "no guide written yet"
}

export interface Pot extends ProductBase {
  kind: "pot";
  widthCm: number;
  material: string; // free text, never empty
  colour?: string;
}

export interface Soil extends ProductBase {
  kind: "soil";
  amount: { value: number; unit: "kg" | "L" };
}

export interface Accessory extends ProductBase {
  kind: "accessory";
}

export type Product = Plant | Pot | Soil | Accessory;
```

### What each part makes impossible

| Rule | How the type enforces it |
| --- | --- |
| Only four kinds | `kind` accepts only the four values, so `"cactus"` is rejected |
| Care belongs only to plants | only `Plant` has `careLevel` and `careGuideGroup` |
| Every plant has a care level | `careLevel` is required on `Plant` |
| A guide link points to a real guide | `careGuideGroup` must be a `CareGuideGroup` |
| Every category has a title and an intro | `categories` is a `Record<CategoryId, Category>`, so none can be left out or half-written |
| Every kind is shown in a category | `categoryOfKind` is a `Record` over every kind, so a new kind does not compile until it has a category |
| Soil always has an amount with a unit | `amount` is required on `Soil`, and the unit is `"kg"` or `"L"` |
| Accessories have no amount | `Accessory` has no `amount` field |
| A pot has a width and a material | both required on `Pot`; colour is optional because it is in the photo |
| A seasonal product has its months | `months` is required, with at least one, when `seasonal` is `true` |
| Months are real | `Month` lists the twelve months, so `"13"` and `"Decmber"` are rejected |
| A count only while selling | `count` exists only on `status: "selling"` |
| "No longer stocked" is not a count of 0 | it is its own status, with no count |
| A one-off has no count | `oneOff` is only `"inStock"` or `"sold"` |
| Sold is final | there is no restock field; nothing turns `"sold"` back |

### Writing the data

The product list uses `satisfies`, so TypeScript checks every product, including extra or misspelled fields:

```ts
// js/data/products.ts
import type { Category, CategoryId, Product } from "./types";

export const categories: Record<CategoryId, Category> = {
  houseplants: { title: "Houseplants", intro: "Easy-going plants that do well indoors in Accra. …" },
  pots: { title: "Pots & Planters", intro: "…" },
  soil: { title: "Soil & Accessories", intro: "…" },
};

export const categoryOfKind: Record<Product["kind"], CategoryId> = {
  plant: "houseplants",
  pot: "pots",
  soil: "soil",
  accessory: "soil",
};

export const products = [
  {
    id: "snake-plant",
    kind: "plant",
    name: "Snake plant",
    price: 40,
    description: "Tall, upright leaves that cope with dry air and very little water. A good first plant.",
    image: "images/products/snake-plant.jpg",
    alt: "A snake plant with tall, upright dark green leaves edged in yellow",
    season: { seasonal: false },
    stock: { type: "restocked", status: "selling", count: 4 },
    careLevel: "easy",
    careGuideGroup: "succulents-cacti",
  },
] satisfies Product[];
```

## 4. Care guides

- One guide covers a group of plants, as on the current site: `houseplants`, `succulents-cacti`, `tropical` and `outdoor`.
- A guide only exists once it is complete. `title`, `light`, `water` and `watchOutFor` are all required, so there are no drafts and no "published" flag. Drafts stay in Ama's notebook.
- The guides are a `Record`, so every `CareGuideGroup` must have a complete guide:

```ts
// js/data/care-guides.ts
import type { CareGuide, CareGuideGroup } from "./types";

export const careGuides: Record<CareGuideGroup, CareGuide> = {
  houseplants: {
    title: "Houseplants",
    light: "Bright, indirect light. A spot near a window that doesn't get direct afternoon sun is ideal.",
    water: "When the top 2 to 3 cm of soil feels dry, usually every 5 to 7 days.",
    watchOutFor: "Standing water. It causes root rot, so empty the saucer after watering.",
  },
  // succulents-cacti, tropical, outdoor: the text from index.html
};
```

Adding a guide means adding its name to `CareGuideGroup` and its entry here, in the same pull request.

## 5. Rules a type cannot check

A type can say "this is a number" but not "above 0" or "a whole number". `js/data/checks.ts` exports `problemsWith(product): string[]`, which returns an empty list when the product is fine:

- `price` is above 0. There are no free items, and a 0 would look the same as a forgotten price.
- `count` is a whole number, 0 or more, so −1 and 2.5 are rejected.
- A pot's `material` is not empty, and its `widthCm` is above 0.
- A soil's `amount.value` is above 0.
- `id` is unique across all products.

`problemsWith` runs in two places:

- **In `npm run check`**, so CI fails on a bad product before customers ever see it.
- **On the page, as a backup.** A product with problems is left out of the page, and the page logs which product and why.

## 6. What the page shows

`js/data/availability.ts` exports `shownAs(product, month)`, so both pages work out the label the same way. The page never chooses between a status, a count and the months: it asks `shownAs`.

`shownAs` checks in this order and stops at the first row that matches:

| Order | Situation | Page shows |
| --- | --- | --- |
| 1 | Sold (one-off) or no longer stocked | hidden, whatever the season |
| 2 | Seasonal, outside its months | "Back in [next month]" |
| 3 | One-off, in stock | "In stock" |
| 4 | Restocked, selling, count above 0 | "In stock" |
| 5 | Restocked, selling, count 0 | "Out of stock" (stays visible, so customers know it will be back) |

- Sold and no-longer-stocked products are checked **first**. Neither is coming back, so the season must never promise them: a sold seasonal one-off never says "Back in March".
- They **stay in the data**, so Ama keeps her records, but are **hidden from the page**.
- Inside its months, a seasonal product follows its stock, so it can still sell out in April.
- "Back in" is the next of the product's months after the current month, going round the year. A product sold in March and September says "Back in September" in July and "Back in March" in October. The months can be listed in any order.

```ts
export type Shown = "in stock" | "out of stock" | `back in ${Month}` | "hidden";
```

**The cost**, stated in our written explanation: Ama must update the count after each sale, or the page shows something she has sold.

## 7. Moving the current data

`js/data/products.js` has 15 sample items. Each moves to `products.ts`:

| Current items | Kind | What to add |
| --- | --- | --- |
| Golden pothos, spider plant, snake plant, peace lily, monstera | `plant` | `careLevel`, and `careGuideGroup` where a guide fits |
| Terracotta and ceramic pots, moss green pot, terracotta planter | `pot` | `widthCm` (from the name, for example 12) and `material` |
| Cactus and succulent mix (3 kg), potting soil (5 kg) | `soil` | `amount`, for example `{ value: 5, unit: "kg" }` |
| Gardening gloves, hand trowel, watering can | `accessory` | nothing extra |

- Every item gets `season` and `stock`. The data is still a placeholder until Ama sends her real stock list.
- The sample data includes at least one of each state in section 6, so every label can be seen and reviewed: a seasonal plant in season, a seasonal plant out of season, a one-off in stock, a sold one-off, an out-of-stock item and a no-longer-stocked item.
- `category` is removed from each item. The shop works it out from `kind` with `categoryOfKind` (section 1).
- `categories` keeps the title and intro for each shop category, now typed as `Record<CategoryId, Category>`.
- Sizes and amounts move out of the names into their own fields, so each is stored once: "Small terracotta pot (12 cm)" becomes "Small terracotta pot" with `widthCm: 12`. The pages show the width and amount from the data.

## 8. Improvements (personal, must be different)

- **Johnson: an easy-care filter.** Shows only plants with `careLevel: "easy"` that `shownAs` says are in stock, each linked to its care guide when it has one. It helps first-time plant owners find plants that suit them, and replaces the hand-written "easy for beginners" FAQ answer with a list that updates itself.
- **Halle: "In season now".** A home page section listing the seasonal plants Ama has this month. It appears and disappears by itself as the seasons change. "Back in [month]" is part of section 6 for both of us, so Halle's improvement is the section itself.

## 9. Git conventions (from EE-03 and EE-04)

- Branch from `develop` and open pull requests into `develop`, with branch names like `feature/typed-products`.
- Use Conventional Commits: `feat(shop): ...`, `refactor(data): ...`, `docs: ...`.
- CI must be green before merging.
- Reviews: label each comment **Must fix before merge** or **Note for later**, and give the reason.

## 10. Decisions

1. **Data shape:** decided. Sections 1 to 6.
2. **Photos:** decided. Every product has an image and its alt text. The cost is that Ama takes a photo before listing something.
3. **Pot and soil details:** decided. A pot has a width and a free-text material; soil has an amount with a unit. These are design choices, not in the brief, kept so customers need to ask Ama fewer questions.
4. **Field names:** decided. The existing `id`, `name`, `price`, `description`, `image` and `alt` stay, so the current data moves over with little change.
5. **TypeScript setup:** decided. Halle opens one small pull request first with only the tooling: `typescript`, `tsconfig.json` (with `strict: true`), a typecheck (`tsc --noEmit`) in `npm run check` and so in CI, and ESLint for `.ts` files. We both branch from it once it merges, so the two setups never conflict.
6. **Where `problemsWith` runs:** decided. In `npm run check` and on the page as a backup (section 5).
7. **Sample states:** decided. The sample data shows every label in section 6 (section 7).
8. **Improvements:** decided. Johnson: an easy-care filter. Halle: "In season now". See section 8.
9. **Category types:** decided. `CategoryId` and `Category` in `types.ts`, and `categoryOfKind` in `products.ts`, so the kind-to-category rule is written once.
10. **`CareGuideGroup`:** decided, renamed from `CareGuideId`. "Id" read like a number, and "category" would clash with the shop's categories, where "houseplants" means something different. The contract already calls them groups.
11. **Sizes out of the names:** proposed in the shared data pull request; approving it confirms. Width and amount are stored only in their own fields (section 7).

## 11. Next steps

1. Halle opens the TypeScript tooling pull request.
2. Once it merges into `develop`, we each branch from it and build independently.
3. We review each other's pull request against this contract before either one merges.
