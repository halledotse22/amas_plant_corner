# EE-05 written explanation: describing what Ama sells

**Halle** · paired with Johnson · December 2026

The model this explains is in `js/data/types.ts`, agreed with Johnson in [docs/ee05-shared-contract.md](../docs/ee05-shared-contract.md). The reasons come from our combined Activity 1 answers.

## 1. What a plant actually is

Ama sells four kinds of product: plants, pots, soil and accessories. A plant is a product with a name, a price, a photo with its alt text, and a **care level** (`"easy"` or `"particular"`), because Ama always knows how fussy a plant is, even before she writes a guide for it. It may point to the care guide for its group.

What took longest to see is that "seasonal" and "one-off" are not kinds of plant. They answer two separate questions that apply to **every** product:

- **When is it sold?** All year, or in certain months (`Season`).
- **How many can exist?** Restocked, or only ever one (`Stock`).

Keeping them separate means a plant can be seasonal *and* a one-off, and a pot can be a one-off too. If "seasonal plant" and "one-off plant" had been two kinds, a seasonal one-off would have had nowhere to go, and one-off pots would have been impossible to describe.

A care guide is not a product. Customers read it; Ama does not sell it, so it has no price and no stock.

## 2. What may be missing, and what may not

Our rule: information may be missing only because it does not exist for that thing, or does not exist yet. It must never be missing because someone forgot to enter it.

| Decision | How the model enforces it | What it prevents |
| --- | --- | --- |
| Every product has a price above 0 | `price` is required; `problemsWith` rejects 0 or less | A forgotten price looking the same as a free item |
| Every product has a photo **and** its alt text | both required, and `problemsWith` rejects them empty | A broken card, or a photo a screen reader user gets nothing from |
| A one-off has no count | `oneOff` only has `"inStock"` or `"sold"` | "3 in stock" on something there is only one of |
| "No longer stocked" is its own status | it has no count; it is not a count of 0 | A 0 that cannot tell "out for now" from "gone for good", which is how the site came to advertise plants Ama stopped selling months ago |
| Sold is final | there is no restock field | A sold one-off coming back as "in stock" |
| A seasonal product has its months | `months` is required, with at least one | Nobody knowing when it is available |
| Months are real | `Month` is the twelve month names | `"13"` or `"Decmber"` |
| Every plant has a care level | required on `Plant` only | A plant that cannot say whether it suits a beginner |
| Care belongs only to plants | only `Plant` has care fields | Watering advice on a bag of soil |
| A care guide is complete or does not exist | `light`, `water` and `watchOutFor` all required; guides are a `Record` over every group | Half a guide reaching the page |
| A pot has its width and material; soil has its amount and unit | required on `Pot` and `Soil`, absent on `Accessory` | "Will my plant fit?" going unanswered, and "5" with no unit |

**Allowed to be missing:**

- **A plant's care guide**, because Ama may stock a plant before she has written its guide. A missing guide means "not written yet", never "needs no care". When the link is there, it must name a real guide.
- **A pot's colour**, because it is already in the photo.
- **Months on a year-round product, care on anything that is not a plant, and an amount on an accessory**, because they do not exist for those things. The model has no field for them at all, rather than an optional one that could be filled in by mistake.

## 3. Shapes, not names

In TypeScript, two types with the same members are the same type, whatever they are called. So if Johnson and I had each written our own description of a plant, both would have compiled happily on our own branches, and they would only have clashed when the branches met. Nothing compares two descriptions until the code has to merge.

That is why we agreed the shape before either of us built anything, wrote it down in the contract, and put the five data files through one shared pull request. Each of us then built our own pages against the same description.

## 4. Where it is strict, where it is permissive, and why

**Strict, because being loose would cost Ama:**

- **Stock is a union of three complete shapes, not one record with optional fields.** One record could hold a one-off with a count of 12, or a no-longer-stocked item with a count, and nothing would notice. With the union there is nowhere to put either, and the page has to ask which kind of stock it is before it can read a count.
- **The shop's categories, the care guides and `categoryOfKind` are `Record`s.** If Ama ever adds a fifth kind of product, the code does not compile until someone says which shop category it belongs in. A product cannot quietly fall out of the shop.
- **Sizes and amounts live in their own fields, not in the name.** "Small terracotta pot (12 cm)" became "Small terracotta pot" with `widthCm: 12`, so the size is stored once and the page shows it from there.

**Permissive on purpose:**

- **Material is free text, not a fixed list.** A fixed list such as `"clay" | "ceramic"` would need a code change every time Ama gets a new kind of pot, which is the problem the brief starts from: for every change, she "has to ask a developer". The cost is that a typo like "terracota" gets through. That only matters if the site ever filters by material, and it does not yet.
- **The care guide link is optional.** Forcing it would mean Ama either writes a guide before she can list a plant, or picks the wrong guide to get past the check. Both are worse than a plant with no guide yet.

**What it still allows that it probably should not, and why I accepted it:**

- **The count is only right if Ama updates it after each sale.** No type can know what happened in the shop today. This is the biggest remaining risk, and the reason it is written into the contract as a cost.
- **The same month can be listed twice**, as in `["May", "May"]`. It changes nothing on the page, so a check was not worth adding.
- **An image path is not checked against a real file.** A misspelt photo name would show a broken image. The data check could test this later.
- **The id format (lower case with hyphens) is only a comment.** A wrong id would still be unique, so nothing breaks, but the photo naming rule would.
- **A price can have more than two decimal places.** `problemsWith` checks it is above 0, not that it is real money.
- **Any product can be seasonal, though the brief only mentions seasonal plants.** `season` is on every product, so a seasonal pot could be written. It is not impossible in real life (a Christmas planter), so we did not forbid it; "In season now" only shows plants, so it does no harm.

**What a type cannot do at all:** "above 0", "a whole number" and "not empty" are rules about values, not shapes. `problemsWith` checks them, in `npm run check` so CI fails on a bad product, and on the page as a backup that leaves a broken product out and names it in the console.

## 5. Making the page come from the data

I did this in small pull requests, one job each, so each could be reviewed on its own:

1. **The shop** (`js/shop.ts`) reads `products.ts`. For each product it asks `shownAs` what to show ("In stock", "Out of stock" or "Back in March"), hides sold and no-longer-stocked items, gets the category from `categoryOfKind`, and shows a pot's width and a bag of soil's amount from their own fields. `products.js` is deleted, so the products exist in one place.
2. **The care guides** are built from `care-guides.ts`, and the four guides typed into `index.html` are deleted. The cost is that without JavaScript the guides cannot show, so a message offers WhatsApp and Call instead, as on the shop page. I accepted that because keeping a hand-written copy as well would bring back two sources of truth, which is the problem Ama started with.
3. **My improvement**, "In season now" (section 6).
4. **The rest of the scripts** (the Dim button, the phone menu, the Ask Ama form, "Ask about this" and the form sender) moved to TypeScript, one commit each, with no change to what they do.

**No assertions.** I did not use `as`, `any` or `@ts-ignore` anywhere. Each time the compiler complained, it had found something real, and the code changed to say what it actually does:

- **The shop and the form** each find all the page parts they need at once and get back either all of them or nothing, so they run fully or not at all, instead of failing halfway.
- **The Dim button** would have crashed if its status line were ever missing, because the old code never checked it was there.
- **The form** would have thanked a visitor as "null" if their name were ever missing.
- **The menu and "Ask about this"** assumed a click always lands on an element; it can land on text, so they now check first.

## 6. My improvement: "In season now"

I wrote the case for this before building it, as the brief asks, then built it in its own pull request.

### What Ama could not do before

Ama could not show customers which seasonal plants she had in a given month. The page was typed by hand, so it only changed when a developer edited it. When a season started, the new plants did not appear, and when it ended, they stayed on the page.

### What she can do now

The home page has an "In season now" section listing the seasonal plants Ama has in stock this month, each with "In season until January" (or whichever month that stretch of the season ends). It appears when a season starts and disappears when it ends, without Ama or a developer doing anything.

It only shows a plant that is in its months **and** in stock, by asking `shownAs`. In April the spider plant is in season but none are in stock, so the section stays hidden rather than advertise a plant Ama has not got. I checked this by running the section as if it were other dates: the peace lily shows from November to January, "until January" even in January, and the section hides itself in February.

### Why it only became possible now the content is structured

Each seasonal plant now has its months recorded as data, so the page can work out what is in season each time it loads. Typing an "In season" section into the page by hand would have been right for a few weeks and then wrong, which is how the old site drifted out of date. This version stays right because it comes from Ama's own months.

### What it is worth to the business

Ama said: "I just want to be able to say these are the plants I have this week without it being a whole thing." For her seasonal plants, this section says it for her.

- Customers learn about seasonal plants while Ama actually has them, so more of her seasonal stock sells.
- The site stops telling people she has plants she does not have, which Ama said was "worse than not having a website at all".
