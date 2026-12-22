# What my tests protect, and what they don't

Written by Halle Dotse about the tests she wrote for **Johnson Saka's** part of the
site (EE-06): `js/catalogue.ts`, `js/easy-care.ts`, and the parts of `js/shop.ts`
that came from his shop.

There is no coverage percentage here on purpose. A percentage says which lines ran
during the tests, not whether a test would notice if those lines did the wrong thing.
Instead, for each behaviour, this says which change would break it and which test
would fail. **I checked every row** by making that change in the code, running the
tests, seeing a test fail, and putting the code back.

Run them with `npm test`. They run in a random order every time, and the seed is
printed at the top.

## `js/catalogue.ts`: which products a page can show

`catalogue.test.ts` passes its own made-up products and dates to `listedProducts`,
so these tests don't depend on Ama's stock list.

| If someone changed the code so that… | This test fails |
| --- | --- |
| a product with a problem (a price of 0) is still listed | "leaves out a product with a price of 0 and logs which product and why" |
| a left-out product is no longer logged as an error | the same test |
| a bad product stops the list (`continue` becomes `break`), so every product after it disappears | "leaves out only the bad product, keeping the good ones before and after it" (added after Johnson's review) |
| two products with the same id are both listed | "keeps the first of two products with the same id and leaves out the second" |
| a product with none left counts as in stock | "keeps a product with none left and labels it out of stock" |
| a seasonal product loses its "back in" month | "labels a seasonal product outside its months with the month it is back" |
| prices are written in another currency | "writes a price in Ghana cedis with two decimal places" |

"Leaves out a one-off that has been sold" and "leaves out a product Ama no longer
stocks" protect hidden products too. When I tried listing hidden products anyway,
TypeScript refused to compile the change before any test ran.

## `js/easy-care.ts`: the easy-care answer in the FAQ

| If someone changed the code so that… | This test fails |
| --- | --- |
| plants that need particular care are named as easy | "leaves out a plant that needs particular care", and "names the easy plants in stock today and not the others" |
| plants that are out of stock or out of season are named | "leaves out an easy plant with none left", "leaves out an easy plant that is out of season", and the page test above |
| following a plant's link no longer opens its care guide | "opens the plant's care guide when its link is followed" |
| a plant's price is dropped from the answer | "shows each easy plant's price in Ghana cedis" (added after Johnson's review) |
| the "None of the easy plants are in stock right now" message is dropped | "says none of the easy plants are in stock, and points to Ask Ama, when there are none" (added after Johnson's review) |

## `js/shop.ts`: the parts that came from Johnson's shop

The tests build the parts of `shop.html` that `shop.ts` uses and set the address.
`initShop` takes the date and the products, so they pass their own seven made-up
products (five shown, two hidden) instead of Ama's placeholder list. Every listener
a test adds is removed after it, so no test can affect the next one.

| If someone changed the code so that… | This test fails |
| --- | --- |
| `?category=pots` is ignored | "shows only pots when the address asks for pots, and names them in the heading" |
| the heading no longer names the chosen category | the same test |
| an unknown category gives no message | "shows everything and says so when the address names a category that does not exist" |
| `Object.hasOwn` is swapped for `in`, so `?category=toString` counts as a category | "treats a name every object has, such as toString, as a category that does not exist" |
| the shop uses `Object.hasOwn` again | "shows everything on an older phone, whose browser has no Object.hasOwn" (this test failed before my fix) |
| the stock label is no longer capitalised ("back in March") | "labels a plant that is out of season with the month it is back" |
| an item with none left is shown as in stock | "keeps an item with none left on the page, labelled out of stock" |
| a pot's size or material is dropped | "gives a pot its size and material" |
| an item's price is dropped from its card | "shows each item's price in Ghana cedis" (added after Johnson's review) |
| Back no longer redraws the list | "going Back shows the list for the address it goes back to" |
| the shop stops putting the item's name on its "Ask about this" button | "pressing an item's Ask about this starts a question that names that item" (the extra test) |

## What my tests do not protect

These are gaps I know about. Nothing fails if any of them breaks.

- **What GitHub Pages publishes.** This is the most important gap. Fault 1 in my
  investigation, raw `main.ts` on the live site, would **not** be caught by any test
  today. Nothing checks that the published pages load scripts a browser can run, or
  that the photos were copied in.
- **How the page looks.** jsdom has no screen and ignores `styles.css`. A CSS rule can
  show something that should be hidden, and every test would still pass. That
  already happened once: "In season now" stayed visible when it was `hidden`, until
  Johnson's fix on #64.
- **Real and older browsers.** My older-phone test only removes `Object.hasOwn`.
  Other features those browsers lack would not show up. Only a real old phone would.
- **My own redesign of the shop:** the search, the sort, the tick boxes, the chips,
  "Clear all", and the "Nothing matches that" message. They are my code, so I don't
  test them, and Johnson's tests on PR #64 don't cover the shop. Right now nobody's
  tests do.
- **A capital letter in the category** (`?category=Pots`). It shows everything, and no
  test says whether that is wanted.
- **Ama's real product list.** My tests now use their own made-up products, so they
  won't break when her real list arrives, but they also don't check her list.
  `npm run check:data` checks it against the rules instead.
- **The filter panel on a laptop.** jsdom has no screen sizes, so the tests always act
  like a phone.
- **A page left open.** The shop works out its list once, when the page loads. A tab
  left open past midnight keeps yesterday's labels, and no test covers it.
- **`js/main.ts`.** Nothing checks that one feature's error can't stop the others, or that the customer is told when a feature fails. Both faults I found were silent.
- **CI.** #64 adds the "Run the tests" step. Until it is merged, a pull request can break any of the behaviours above and still show green.

## The extra test (deliverable 5)

**The test:** "pressing an item's Ask about this starts a question that names that
item", in `js/shop.test.ts`. It is marked as an **integration test**.

**The case neither of us covered.** The shop is Johnson's code and "Ask about this" is
mine. They only work together through the button the shop draws: `data-js="ask-about"`,
with the item's name in `data-product` (shared contract, section 3).

- **My tests of the shop** never pressed that button.
- **Johnson's tests of `ask-about.ts`** use buttons they make themselves, not the shop's.

So if the shop stopped naming the item on its button, both our suites would still
pass, and "Ask about this" would silently do nothing for the customer.

**What it does.** It opens the shop, starts "Ask about this" as the home page would,
presses the button on the Golden pothos, and checks that the question box says "Hi
Ama, I have a question about the golden pothos."

**How I know it would fail.** I broke the join three ways, and the test failed each
time:

- the shop stopped putting the name on the button
- the shop renamed the button's `data-js` hook
- the shop put the same name on every button: the question said "about the this item"

**Why it was worth adding.** It protects the one place where my code and Johnson's
meet, which neither of us owns alone. It also ties back to the investigation:
"Ask about this" was one of the features that looked broken while I was testing
(row 3a).