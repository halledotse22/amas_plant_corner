# EE-05 Write-up: Johnson

## 1. How we described the data, and why

Halle and I agreed the shape of the data before either of us built anything ([shared contract](../ee05-shared-contract.md)). The types are in `js/data/types.ts`. Most of our decisions start from Ama's own complaint: "the site tells people I have things I do not have".

### What a plant is

A plant is one of four kinds of product: `plant`, `pot`, `soil` and `accessory`. Like every product, it has a name, a price, a description, a photo with alt text, and an answer to two questions: when is it sold, and how many can exist. On top of that, a plant has two things only plants have:

```ts
export interface Plant extends ProductBase {
  kind: "plant";
  careLevel: "easy" | "particular";
  careGuideGroup?: CareGuideGroup; // missing means "no guide written yet"
}
```

- **A care level is required.** The brief says "some plants need very particular care and others need almost none". Ama knows this about a plant before she writes any guide, so there is no reason for it to be missing.
- **Care belongs only to plants.** A pot, a bag of soil or a trowel has no care level or care guide. The type doesn't have those fields, so they can't be added to the wrong kind of product.
- **A cactus is a plant, not a fifth kind.** `kind` only accepts the four values, so `"cactus"` is rejected.
- **Care guides are not products.** Customers read them, and Ama doesn't sell them, so a guide has no price or stock. One guide covers a group of plants (houseplants, succulents and cacti, tropical, outdoor), and a plant points to its group.

Soil and accessories are two kinds, not one, because soil always has an amount and accessories never do. As one kind, the amount would have had to be optional, and a bag of soil could be saved with no size.

### Two separate questions about every product

```ts
// When is it sold?
export type Season =
  | { seasonal: false }
  | { seasonal: true; months: [Month, ...Month[]] };

// How many can exist?
export type Stock =
  | { type: "restocked"; status: "selling"; count: number }
  | { type: "restocked"; status: "noLongerStocked" }
  | { type: "oneOff"; status: "inStock" | "sold" };
```

Keeping "when" and "how many" separate means a product can be seasonal **and** a one-off. The brief says "a one-off piece", not "a one-off plant", so a pot can be a one-off too.

### Where we refused to allow something to be missing

| Required | What it prevents |
| --- | --- |
| Name, price and description on every product | An item on sale that Ama can't sell. The price must also be above 0, because a 0 looks the same as a forgotten price. |
| A photo with its alt text, always together | A broken card on the shop page, or a photo that tells a screen reader user nothing. The cost is that Ama takes a photo before listing something. |
| An availability status on every product | The site advertising a plant Ama "stopped stocking months ago". There is no "unknown" status. |
| A count while a restocked product is selling | The page guessing whether something is in stock. The count decides "In stock" or "Out of stock". |
| The months on a seasonal product, at least one | A seasonal product nobody knows the season of. `Month` lists the twelve months, so `"13"` and `"Decmber"` are rejected. |
| A care level on every plant | Losing the one thing the brief says about plant care, and it is what my easy-care filter needs (section 4). |
| All three parts of a care guide: light, water and what to watch out for | A half-written guide reaching customers. Drafts stay in Ama's notebook, so there is no "draft" or "published" flag. Every group must have a complete guide (`Record<CareGuideGroup, CareGuide>`). |
| A pot's width and material | Customers having to message Ama to ask "will my plant fit?". Material is free text, so a new kind of pot never needs a code change; the cost is that a typo isn't caught. |
| Soil's amount with a unit (`kg` or `L`) | "5" on its own, which means nothing. |

### Where we allowed something to be missing

The rule: something may be missing only because it doesn't exist for that product, or doesn't exist yet. Never because someone forgot.

| Allowed to be missing | Why, and what we did so it can't be misread |
| --- | --- |
| A plant's care guide | Ama may get a plant before its guide is written. Missing means "no guide yet", never "needs no care", and when it is there it must name a real group. |
| The months on a year-round product | It has none. The type only allows months when `seasonal` is `true`. |
| A pot's colour | It is already in the photo. |
| A count on a one-off | There is only ever one. A one-off is `inStock` or `sold`, never "3 in stock". |
| A count on a no-longer-stocked product | It isn't being sold, so there is nothing to count. "No longer stocked" is its own status, so a count of 0 ("out for now") can't be confused with "gone for good". |

**Sold is final.** There is no field to restock a one-off, so nothing can turn `"sold"` back into `"inStock"`.

### What a type can't check, and what the page shows

A type can say "this is a number", but not "above 0" or "a whole number". `problemsWith` in `js/data/checks.ts` checks those rules: the price is above 0, a count is a whole number of 0 or more, a pot's width and an amount are above 0, nothing that appears on the card is blank, and no two products share an id. It runs in two places:

- **In `npm run check` and CI**, so a bad product fails the build before customers see it.
- **On the page, as a backup.** A product with problems is left out, and the console says which one and why.

The page never decides for itself what to show. `shownAs` in `js/data/availability.ts` checks in a fixed order:

1. Sold or no longer stocked: **hidden**, whatever the season. A sold seasonal one-off never says "Back in March".
2. Seasonal and outside its months: **"Back in [next month]"**.
3. Otherwise, the stock decides: **"In stock"** or **"Out of stock"**.

Sold and no-longer-stocked products stay in the data, so Ama keeps her records, but they never appear on the page. Out-of-stock products stay visible, so customers know they will be back. Because both pages ask `shownAs`, the shop and the home page can never disagree about the same plant.

**The cost we accepted:** Ama has to update the count after each sale, or the page shows something she has sold. Changing a number is still far quicker than asking a developer.

## 4. My improvement: the easy-care filter

**Pull request:** [#49](https://github.com/halledotse22/amas_plant_corner/pull/49)

**What it is.** On the home page, the answer to "Which plants are easy for beginners?" is now built from the data. It lists every plant with `careLevel: "easy"` that `shownAs` says is "in stock" today, with its price and a link to its care guide. Following the link opens that guide.

**What Ama couldn't do before.** The answer used to be hand-written: "The snake plant, golden pothos and spider plant…". Nothing told the page whether those plants were actually available. Today, in December, the spider plant is out of season ("Back in March"), so the old answer was recommending a plant Ama doesn't have. That is exactly the problem in the brief. Before, keeping it right meant asking a developer to edit the page every time stock or the seasons changed. There was also no link from a plant to the advice on how to look after it.

**What changed to make it possible.** Every plant now has a care level, a stock status, a season and a care guide group. The filter is just a question asked of that data: easy, and in stock today.

**What it is worth to the business.**

- **It never recommends a plant Ama can't sell.** A plant that sells out, goes out of season or is no longer stocked drops off the list. It comes back when Ama restocks it, with no one editing the page.
- **It reaches the customers the shop is aimed at.** The home page promises "friendly advice for first-time plant owners". A beginner gets a short list they can buy today, instead of the whole shop.
- **It sends them straight to the care advice.** Each plant links to its guide, so a new owner reads how to look after it before buying. Ama gets fewer basic care questions, and a beginner whose first plant survives is more likely to come back for another.
- **It costs Ama nothing to keep up to date.** She already sets the care level and stock for each plant. Marking a new plant as easy adds it to the list.

**How it works.** `easyCarePlants()` in `js/easy-care.ts` starts from the same list the shop page uses (`listedProducts()` in `js/catalogue.ts`). So a product with problems is left out here too, and hidden products never appear. It then keeps the plants that are easy and "in stock". A plant without a care guide is still listed, but without a link, because it has no guide yet. If no easy plant is in stock, the answer says so and points to Ask Ama. Without JavaScript, the answer points to Ask Ama and the houseplants in the shop, so it never names a plant that might not be available.

**Testing.** With today's data, the list shows the golden pothos and the snake plant, and leaves out the spider plant. I also ran the filter on changed copies of the data. A restocked spider plant appears in April but not in December. A golden pothos changed to "particular" drops off. With no plants in stock, the list is empty. `npm run check` and `npm run build` pass.
