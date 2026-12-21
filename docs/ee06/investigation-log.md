# Investigation log: "a page came up empty"

## 1. The report, taken apart

| What was actually said | What it is tempting to assume | What nobody knows |
| --- | --- | --- |
| A page came up empty. | The shop page is broken. | Which page: the shop, the home page, or a care guide. |
| She was looking at a plant. | It happens for every plant. | Which plant, or which category. |
| She mentioned it on her way out. | It is still happening now. | When she looked. |
| Nothing about her phone. | It happens on every phone. | Which phone, which browser, what connection. |
| Nothing about how she got there. | She came from the home page. | Her route: a link, a search, the Back button, or a tab left open. |

## 2. When the fault could be seen

From PR #58 merging (16 December 2026, 10:25 UTC, commit `1b083ca`) until the
first deploy run after PR #61 (17 December 2026, 15:49 UTC, commit `b44fc34`),
about 29½ hours. Accra is on GMT, so these are Accra times too.
A browser may keep its saved copy of a page for up to 10 minutes (row 13), so some
visitors could still see it until about 15:59.

## 3. Attempts, one change at a time

| # | Variable | What I changed | What I expected | What happened | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | Environment | Served release `1b083ca` as GitHub Pages did, without building | The shop list | Heading "What Ama sells", then straight to the footer: no products, no "Show" filter, no message, and no "Dim this page" switch. The offer strip still showed (plain `promotions.js` ran). Console: "Failed to load module script … MIME type of "video/mp2t"" for `main.ts`. I tried it twice and got the same result both times. | [Screenshot](evidence/evi_1.png) |
| 1h | Page | Opened the home page of `1b083ca` served without building | The whole home page, with care guides, "In season now", the Ask Ama form and the Dim switch | The HTML parts showed: the offer strip, the header, the hero, the three category cards with their prices, About Ama, the WhatsApp and call buttons, and "Questions people ask Ama". Every part built by JavaScript was missing: "In season now" had its heading and text but no plants, "Plant care tips" had its heading and text but no guides, the Ask Ama form was gone, and there was no "Dim this page" switch, so the page stayed dark with no way to change it. Console: the same "Failed to load module script … MIME type of "video/mp2t"" for `main.ts`. | [Screenshot](evidence/evi_1h.png) |
| 2 | Environment | Served `7c89b14` (before TypeScript) the same way | The shop list, because this version loads `js/main.js`, which a browser can run | The full list showed: heading, the "Show" filter, Houseplants with photos and text. The filter worked, and "Dim this page" and the offer strip both showed. No errors in the console (only a yellow note that images load lazily, which is the browser saving data, not an error). | — |
| 2h | Page | Opened the home page of `7c89b14` served without building | Everything shows, because this version loads `js/main.js` | Everything loaded: the care guides and FAQ answers open and close with all their details, "Dim this page" shows and works, and the offer strip shows. No errors in the console. | — |
| 3 | Environment | Opened the shop of `1b083ca` built with `npm run build` | The full list, since built code is JavaScript | JavaScript ran: all three categories listed with names, prices, stock ("In stock", "Back in March", "Out of stock") and "Ask about this" buttons. But every product photo was broken and the offer strip was missing. Console: 14 errors, all 404 (Not Found), for `promotions.js` and each product photo. Same cause as 3h: the build doesn't copy files the HTML doesn't point to. | [Screenshot](evidence/evi_3.png) |
| 3h | Page | Opened the home page of `1b083ca` built with `npm run build` | The whole home page working, since built code is JavaScript | JavaScript ran: "Dim this page" showed and worked, and "In season now" listed the peace lily with its price and season. But the offer strip was missing and the peace lily's photo was broken. Console: 404 (Not Found) for `promotions.js` and `peace-lily.jpg`. The build alone doesn't copy files the HTML doesn't point to: the plain `promotions.js` script and the product photos named in `products.ts`. | [Screenshot](evidence/evi_3h.png) |
| 3a | Route | Clicked "Ask about this" on the shop, served with `npx serve` | The home page form opens with "Hi Ama, I have a question about the …" typed in | With `npx serve`'s default settings, the form opened but the question box was empty, and the address was `/#ask-ama` with no `?ask=`. With `serve.json` set to `{ "cleanUrls": false }` (on `7c89b14`), the question box filled in. Not a fault in the site: `serve` dropped the `?ask=` part when it redirected. | — |
| 3b | Route | Clicked the Pots & Planters card on the home page, served with `npx serve` | The shop opens showing only pots | With `npx serve`'s default settings, the shop showed every category, and the address was `/shop` with no `?category=`. With `serve.json` set to `{ "cleanUrls": false }` (on `7c89b14`), the address stayed `shop.html?category=pots`, and only pots showed with the filter on "Pots & Planters". Not a fault in the site: `serve` dropped the `?category=` part when it redirected. | — |
| 3c | Environment | Built `1b083ca`, then copied in `images` and `promotions.js`, as `deploy.yml` does | Everything working, with no missing files | Both pages worked fully: every photo loaded on the home page and the shop, the offer strip showed on both, the lists, "In season now", the care guides and the Dim switch all worked. No errors in the console. | — |
| 4 | Route | Opened `shop.html?category=plants` (a category that doesn't exist) | The page wouldn't load at all (a 404 error), or it would send me somewhere else | The page loaded. Under "Sort by" it said "We couldn't find that category, so here is everything Ama sells (13 items).", and all 13 items showed. No errors in the console (only the lazy-loading note). No 404, because `shop.html` exists: only the page's JavaScript reads `?category=`, and for an unknown one it shows everything with a message. | [Screenshot](evidence/evi_4.png) |
| 5 | Route | Opened `shop.html?category=Pots` (capital P) | The same as row 4 | The same as row 4: "We couldn't find that category, so here is everything Ama sells (13 items).", with all 13 items showing. No errors in the console. The page treats `Pots` as a different word from `pots`. | [Screenshot](evidence/evi_5.png) |
| 6 | Route | Searched "orchid" (nothing matches) | A message saying there's no product like that | It showed "0 items" with an "orchid" tag that can be removed (×), then a dashed box: "Nothing matches that. Try another word or clear the filters, or ask Ama if she has it." with "ask Ama" as a link. The address became `shop.html?q=orchid`. No errors in the console (only the lazy-loading note). | [Screenshot](evidence/evi_6.png) |
| 7 | Route | Chose "Soil & Accessories" in the filter, then pressed the browser's Back button | Back returns to showing all the products | Choosing Soil changed the address to `shop.html?category=soil` and the tab title to "Soil & Accessories". Back changed the address to `shop.html` and the title to "What Ama sells", and all the products showed again. The list always matched the address. No errors in the console (only the lazy-loading note). | — |
| 8 | Device | Turned JavaScript off, then opened the shop and the home page | The items in the shop, the offer card, "In season now" and the "Dim this page" switch wouldn't load | **Shop:** no list, no offer card and no "Dim this page" switch, but a message in place of the list: "The list of items needs JavaScript, which is not running in your browser. You can go back to the home page, call Ama on 0244 000 000 or ask her on WhatsApp what is in stock." **Home:** no offer card and no "Dim this page" switch. "Plant care tips" said "The care guides need JavaScript, which is not running in your browser…" with WhatsApp and call links. But "In season now" showed only its heading, intro and "All plants" button, with no plants and **no message**. No errors in the console. | [Shop](evidence/evi_8a.png) · [Home](evidence/evi_8.png) |
| 9 | Device | Set the width to 320 px (a very small phone) and scrolled the whole shop and home page | Everything shows, with nothing cut off | Everything showed on both pages: the shop's filters, search, sort and every item, and every section of the home page. Nothing was cut off, hidden or empty. No errors in the console (only the lazy-loading note). | — |
| 10 | Device | Slow 3G throttling in DevTools, then reloaded the shop and the home page | The text would load first and the photos more slowly | The text showed first on both pages, and the photos filled in a little later. Nothing stayed empty: every item and section appeared once the page finished loading. No errors in the console (only the lazy-loading note). | — |
| 11 | Environment | Opened the live shop and home page (GitHub Pages, 21 December) | Both pages work, since the deploy fix went live on 17 December | The shop loaded fully, with no errors in the console. The home page loaded fully, with only the lazy-loading note in the console. | — |
| 12 | Data | Searched "green ceramic" on the live shop (the green ceramic pot is a one-off that has sold, so it's hidden) | It will say no product matches the search | "0 items", a "green ceramic" tag that can be removed (×), and the message "Nothing matches that. Try another word or clear the filters, or ask Ama if she has it." with "ask Ama" as a link. A sold item is hidden, but the page says so and gives the customer a next step. | [Screenshot](evidence/evi_12.png) |
| 13 | Time | Opened the live shop and read the `cache-control` header on `shop.html` in DevTools (how long a browser may keep the page) | The page is fetched fresh every time | `Cache-Control: max-age=600`. A browser may reuse its saved copy of `shop.html` for up to 600 seconds (10 minutes) without asking GitHub for a new one. So someone who opened the shop just before the fix could still get the old page, which loaded `js/main.ts`, for up to 10 minutes after it: the window really ends at about 15:59 on 17 December, not 15:49. | [Screenshot](evidence/evi_13.png) |
| 14 | Device | A browser without `Object.hasOwn` (Safari before 15.4, Chrome before 93), tested with Jest: removed `Object.hasOwn`, then opened the shop | The shop would come up empty, as on Johnson's older phones | Before the fix, the test failed: the status line was empty instead of "13 items", so no items were drawn. `shop.ts` uses `Object.hasOwn` to read the category from the address, and it throws on those browsers. After the fix (`Object.prototype.hasOwnProperty.call` instead), the test passes. **Real fault, still live until this fix is deployed.** | [Failing](evidence/evi_14.png) · [Failing, summary](evidence/evi_14a.png) · [Fixed](evidence/evi_14b.png) |

The time (the end of a plant's season), the data (an empty category, a broken
product) and an older browser can't be changed in the browser, so I test them
with Jest instead.

**Test server note.** By default, `npx serve` redirects `shop.html` to `/shop` and `index.html` to `/`, and drops anything after `?` on the way. That made two working features look broken: the home page category cards showed every category, and "Ask about this" left the question box empty. GitHub Pages doesn't redirect. I changed only one thing, turning the redirects off with `serve.json` set to `{ "cleanUrls": false }`, and repeated both on `7c89b14`. The Pots card then opened `shop.html?category=pots` and showed only pots, and "Ask about this" filled in the question box. So both came from my test server, not from the site.

## 4. Verdict

**Real fault.** From 16 December 2026, 10:25 UTC, to 17 December 2026, 15:49 UTC,
GitHub Pages published the repository's raw files. Every page loaded `js/main.ts`,
and browsers refused it because it was sent as `video/mp2t`. On the shop, that left
the heading and the footer with nothing in between: no items, no filter, no message.
On the home page, "In season now", "Plant care tips", the Ask Ama form and the Dim
switch all disappeared. This happened to every visitor, on every phone, whichever
plant they were looking at.

**The cause.** PR #58 switched the pages from `main.js` to `main.ts`. That is right for
Vite, but nothing built the site before GitHub Pages published it. Rows 1 to 3c show
this one change at a time:

- the same code, served raw: empty (row 1)
- before TypeScript, served raw: works (row 2)
- built only: the JavaScript works, but the photos and the offer are missing (row 3)
- built, with the photos and `promotions.js` copied in: everything works (row 3c)

The fix is `.github/workflows/deploy.yml`, which builds the site and copies those files
in. It went live with PR #61 on 17 December at 15:49. Row 11 shows the live site works
on 21 December.

**What I checked.** I changed one thing at a time: where the site came from (rows 1 to
3c), which page (1h to 3h), how the customer got there (3a, 3b, 4 to 7), and the device
(8 to 10). Nothing else made a page come up empty. A wrong or capitalised category
link, a search with no match, the Back button, JavaScript off, a 320 px screen and a
slow connection all either work or say why the space is empty. Two things that looked
broken (3a and 3b) came from my test server, not the site.

**What I can't prove.** That this was the customer's visit. Ama doesn't know when she
looked. If it was before 16 December, 10:25, or after about 15:59 on 17 December, this
fault can't explain it. (The fix went live at 15:49, but GitHub Pages lets a
browser keep its saved copy of a page for up to 10 minutes: row 13.)

**Still to check, with tests.** These can't be changed in the browser, so I test them
with Jest:

- an older browser without `Object.hasOwn`, which `shop.ts` uses to read the category
  from the address
- the end of a plant's season
- unusual product data

**Smaller things I noticed:**

- With JavaScript off, "In season now" shows its heading but no plants and no message
  (row 8).
- `?category=Pots` isn't recognised and shows everything (row 5). Worth noting, not a fault.

**What would change my mind:**

- **If the customer's visit was outside the window,** this fault isn't what she saw, and
  her visit stays not settled.
- **If the older-browser test shows the shop goes empty without `Object.hasOwn`,** there's
  a second real fault, and it's **still live today.** That matters most for Ama's worry,
  "is it still happening to other people?"
- **If the live site showed an empty shop after 17 December, 15:49,** the fix didn't work.
  Row 11 checked this: it works.
