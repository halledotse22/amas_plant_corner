# EE-06 Investigation: "The page came up empty"

**Site checked:** https://halledotse22.github.io/amas_plant_corner/ (built from `main` at `b44fc34`)
**Date:** 20 December 2026

## Summary

**It is a real fault.** On phones with an older browser, the shop page shows its heading, the Christmas offer and an empty search bar, with no items and no message. On the home page, the plant care guides and the message form disappear in the same way.

The cause is one JavaScript method, `Object.hasOwn`, which older browsers do not have. The shop calls it before drawing any items. When it fails, `main.ts` catches the error and logs it to the console, so the rest of the page loads normally, but the list is never drawn and the customer is told nothing.

I cannot prove this was the customer's phone, because nobody knows what she used. But it is the only cause I found that gives a truly empty page. Everything else I tried either works or shows a clear message. It also answers Ama's real worry: this happens to **every** visitor on an affected phone, every time, and she would never hear about it, because the error is only recorded on the customer's own phone.

## What we know, and what we don't

| Known | Not known |
| --- | --- |
| A customer said "a page came up empty" | Which page, or which plant |
| She was looking at a plant | When it happened |
| She was not upset, and she did not say it was slow or showed an error | What phone or browser she used |

Since the report is so thin, I didn't start from a guess. I listed every way a page on this site could look empty, checked each one against the live site, and kept only what I could reproduce.

## What I checked

All checks were on the live site unless marked "local copy". The local copy is the live site's own files (`shop.html`, `index.html` and the built `assets/main-BishPRjw.js`), downloaded unchanged and served from my laptop.

| # | What could make a page look empty | How I checked | Result |
| --- | --- | --- | --- |
| 1 | The shop is broken for everyone | Opened `shop.html` in Chrome | Works: 13 items, "13 items" status line |
| 2 | An old or mistyped category link, like `?category=plants` | Opened `shop.html?category=plants` | Works: all 13 items, with "We couldn't find that category, so here is everything Ama sells" |
| 3 | A search with no results, like a plural ("peace lilies") | Opened `shop.html?q=peace%20lilies` | **Not empty:** "0 items" and "Nothing matches that. Try another word or clear the filters, or ask Ama if she has it." |
| 4 | A plant that has since sold or is no longer stocked (hidden by `shownAs`) | Read `availability.ts` and `catalogue.ts`; a search for a hidden item goes down the same path as check 3 | **Not empty:** same "Nothing matches that" message |
| 5 | A plant out of season | Spider plant on the live shop | Still listed, with "Back in March" |
| 6 | A page left open for days | Read `shop.ts`: the list is worked out once, when the page loads | Can show an out-of-date label until the page is reloaded, but never an empty list |
| 7 | A page opened days earlier, reloaded after we deployed a new version | Checked GitHub Pages: HTML is cached for 10 minutes (`max-age=600`), and old script files are deleted on each deploy (an old bundle name and the old `js/main.js` both return 404) | Possible, but only in the 10 minutes after a deploy. Unlikely, but not ruled out |
| 8 | JavaScript switched off | Read `shop.html` | Not empty: the `<noscript>` message points to the home page, Call and WhatsApp |
| 9 | **JavaScript on, but an older browser** | Searched the code and the live bundle for features older browsers lack; then ran the local copy with `Object.hasOwn` removed, which is what those browsers have | **Empty.** No items, no status, no message (evidence below) |

Check 9 is the fault. Checks 1 to 8 show the site handles everything else with something on screen.

## The fault

### What the customer sees

On the shop page, the heading and offer load, and then nothing. There is no list, no "0 items", and no "Nothing matches" message. The Filters box has no categories in it.

![The shop page on an older browser: heading, offer and search bar, but no items](evidence/shop-old-phone.png)

On the home page, "Plant care tips" says "Choose a topic to read Ama's care guide for that type of plant", with no topics under it. The "Or leave Ama a message" form is also missing. If she was reading about a plant's care, this is exactly "a page came up empty".

![The home page on an older browser: the care tips heading with no guides under it](evidence/care-tips-old-phone.png)

Measured in the browser on the local copy:

| | Live files, unchanged | Same files, without `Object.hasOwn` |
| --- | --- | --- |
| Items in the shop | 13 | 0 |
| Shop status line | "13 items" | empty |
| Care guides on the home page | 4 | 0 |
| Message form | shown | hidden |
| Console | no errors | `TypeError: Object.hasOwn is not a function` |

### Tracing it to the cause

1. `js/shop.ts` checks whether a category name is real with `Object.hasOwn` (lines 34 to 36):

   ```ts
   function isCategoryId(value: string | null): value is CategoryId {
     return value !== null && Object.hasOwn(categories, value);
   }
   ```

2. `initShop()` calls it while building the category tick boxes (line 244), **before** the first `render()` (line 365). So on a browser without `Object.hasOwn`, `initShop()` throws before a single item is drawn.

3. `js/main.ts` runs each feature inside `try { init(); } catch (error) { console.error(error); }`. That is deliberate, so one broken feature can't stop the others, and it works: the menu, Dim and the offer still load. But the catch only writes to the console. The customer sees a page that looks finished, with a gap where the items should be.

4. The `<noscript>` fallback doesn't help, because it only shows when JavaScript is switched **off**. Here JavaScript is on and running; one call fails.

5. The same method is used in `js/care-tips.ts` (line 30, the care guides) and `js/form.ts` (line 56, the message form), which is why those disappear too. `develop` (at `d88cd8b`, not yet live) adds a fourth use in `js/from-prices.ts` (line 10), so the next deploy would spread the fault to the "From GH₵" prices on the home page.

6. Nothing caught it before release:
   - `tsconfig.json` has `"lib": ["ES2022", ...]`, so TypeScript accepts `Object.hasOwn` as normal.
   - Vite changes syntax for older browsers, but does not add missing built-in methods, so the live bundle calls `Object.hasOwn` four times with no fallback.
   - ESLint uses `ecmaVersion: "latest"`, and CI only checks formatting, HTML, lint and the build. Nothing checks which browsers the site supports.
   - Our own EE-04 docs list `Object.hasOwn` as the reason the shop is "never a blank page". It protects against a wrong category, but on an older phone it is what makes the page blank.

### Who is affected

`Object.hasOwn` arrived in Chrome 93 (2021), Safari 15.4 (March 2022), Firefox 92 and Samsung Internet 17. Phones that stay on older versions include iPhone 6 and earlier (stuck on iOS 12), iPhones that were never updated past iOS 15.3, and older Android phones whose browser or in-app browser (for example, opening the link from WhatsApp) is not kept up to date. A neighbourhood shop's customers will include people on secondhand and older phones, so this is a real group, not an edge case.

Browsers older still, from before 2020, can't read the bundle at all, because it uses `?.` and `??`. The result is the same: an empty page with no message.

## Conclusion

- **Real fault:** yes. Reproduced, traced to `Object.hasOwn` in `shop.ts`, `care-tips.ts` and `form.ts`, and to `main.ts` hiding the failure from the customer.
- **Is it what this customer ran into?** Most likely, but not proven. It is the only cause I found that gives a truly empty page, and it fits her report: she was looking at a plant, the page wasn't broken-looking or slow, it was just empty, and she wasn't upset. The other possibility is a page reloaded within 10 minutes of a deploy (check 7), which is much less likely.
- **Is it still happening?** Yes, to every visitor on an affected phone, on every visit, until it is fixed.

## Limits of this investigation

- I simulated an older browser by removing `Object.hasOwn` from a modern one. That reproduces this failure exactly, but it won't find other missing features. The fix should be confirmed on a real older phone, or a service like BrowserStack, with iOS 15.0 Safari or an old Android browser.
- I checked the two pages the site has. If Ama adds pages, they run the same bundle and would fail the same way.

## What should change

1. **Fix the cause.** Replace `Object.hasOwn(object, key)` with `Object.prototype.hasOwnProperty.call(object, key)`, which every browser supports and does the same job, in `shop.ts`, `care-tips.ts`, `form.ts` and, on `develop`, `from-prices.ts`.
2. **Never fail silently.** When a feature's `init()` throws, show the customer something, such as "The list didn't load. Call Ama or ask her on WhatsApp," instead of a gap.
3. **Let Ama find out.** The error only exists on the customer's phone, so Ama can't know how often it happens. The smallest fix is to send caught errors somewhere she can see them (an error-reporting service, or the same form service the contact form uses).
4. **Stop it coming back.** Add a Jest test that removes `Object.hasOwn`, starts the shop, and expects items on the page. It fails today and passes after the fix (deliverable 2).
