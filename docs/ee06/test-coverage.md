# EE-06 What my tests protect, and what they don't

**Tests:** Halle's parts of the site, on branch `test/ee06-halle-tests` (95 tests, `npm test`)

## How I know they protect anything

A test that passes whatever the code does protects nothing. So after writing the tests, I broke Halle's code on purpose, 21 different ways, one at a time, and ran the tests each time. Every break made at least one test fail. At first, one break got through: working out the month from the phone's own clock instead of Accra's. I rewrote that test until it caught it.

## What is protected

If any of these stops working, a test fails.

| Part of the site | What the tests make sure of |
| --- | --- |
| **Plant care tips** | Every guide Ama has written appears, in her order, with its title and its Light, Water and Watch out for, in her words. Only one opens at a time, all start closed, and the no-JavaScript message is replaced. |
| **"From" prices** | Each category shows its cheapest price. A sold item, something Ama no longer stocks, or a product with a mistake in its data never sets that price. A category with nothing on sale shows no price rather than a wrong one. |
| **In season now** | A seasonal plant appears in its months and while in stock, with the month its season ends. Plants out of season, sold out, sold all year, and seasonal pots are left out. The section hides itself when nothing is in season. |
| **Stock labels** (In stock, Out of stock, Back in March) | Every label the contract lists, in the contract's order: a sold seasonal one-off is hidden and never promises "Back in". "Back in" is always a later month, going round the year. The month is Accra's, even on a phone set to another time zone. |
| **Product data checks** | A price of 0, a blank name or photo description, a count of −1 or 2.5, a pot with no width or material, soil with no amount, and two products with the same id are all caught. Ama's real product list passes. |
| **Dim this page** | It turns on and off, is remembered, follows the phone's own light or dark setting until the visitor chooses, and keeps working when the phone blocks saving. |
| **Phone menu** | It opens and closes from its buttons, on Escape, on a click outside, when a section is chosen, and when focus is tabbed out. Focus goes back to Menu when it should. |
| **Ask about this** | It starts the question naming the item, never wipes what the customer typed, never adds the same item twice, and falls back to WhatsApp when the form isn't working. Arriving from the shop with `?ask=` fills the question in, then tidies the address. |
| **Older phones** | The care guides and "From" prices still appear on a browser without `Object.hasOwn` (Safari before 15.4, Chrome before 93). This is the fault from the investigation. |

## What is not protected

Any of these could break tomorrow without a single test failing.

**Older phones, beyond the one fault we found.** The tests remove one missing feature, `Object.hasOwn`. An older phone may lack others, and browsers from before 2020 can't read the site's script at all. Nothing runs the site on a real older browser.

**Your shop page and message form.** They still use `Object.hasOwn`, so they are still empty on older phones. My tests cover only Halle's parts. Halle writes the tests for these, and the fix goes with her failing test.

**A feature that fails is still silent.** When any feature breaks, `main.ts` writes to the console and the customer sees a gap with no message. No test checks that the customer is told something, because the site doesn't do it yet.

**Ama still can't tell whether it is happening.** This was her real worry. The tests run on our laptops, not on customers' phones. If a new fault reaches the live site, the error is still recorded only on the customer's phone.

**The offer banner.** `promotions.js` keeps its code to itself, with nothing a test can call, so the Christmas offer, its dates and its countdown are untested.

**What the page looks like.** The tests run in a pretend browser with no screen. They check what is on the page, not that it is visible, readable or laid out properly. A CSS change that hid the care guides would pass every test.

**The parts written in the page itself.** The script in `<head>` that applies a saved Dim choice before the page appears, and the no-JavaScript messages, are in `index.html` and `shop.html`, not in code a test can run.

**Going to the home page from the shop.** When "Ask about this" is pressed on the shop page, it sends the customer to the home page. The pretend browser can't change pages, so only the arrival half is tested.

**The menu underline.** Underlining the section on screen needs the page to scroll, which the pretend browser can't do.

**Out-of-stock items and the "From" price.** An item that is out of stock is still listed, so it can still set the "From" price. The code doesn't say whether that is intended, so no test holds it either way. It is a question for Halle.

**Stale pages.** Everything is worked out when the page loads. A page left open into a new month, or after an item sells, shows old information until it is reloaded. Nothing tests that, and nothing refreshes it.
