# EE-06 What my tests protect, and what they don't

**Scope:** Halle's parts of the site, 124 tests (`npm test`, also run by CI on every pull request).

**Checked:** I broke Halle's code on purpose 21 ways. Every break made a test fail.

## Protected

- **Care tips:** every guide shows, with its title, Light, Water and Watch out for.
- **"From" prices:** always the cheapest item listed. Withdrawn items never count; sold-out and out-of-season items do, on purpose.
- **In season now:** shows in-season plants that are in stock, and is off screen when there are none (checked with the site's real CSS).
- **Stock labels:** In stock, Out of stock, Back in [month] and hidden, in the contract's order, using Accra's month.
- **Data checks:** bad prices, blank text, wrong counts, duplicate ids.
- **Ask Ama form:** each error message, the reply formats, the character limit, sending, a failed send with the WhatsApp fallback.
- **Dim, the phone menu, Ask about this:** each works as described in its file.
- **Older phones:** the care guides, "From" prices and message form still show without `Object.hasOwn`.

## Not protected

- **Other older-phone gaps:** only `Object.hasOwn` is tested, and nothing runs on a real old phone.
- **Shop:** still empty on older phones. That is my code, so it is in Halle's tests, not these.
- **Silent failures:** a broken feature still shows no message to the customer.
- **Ama finding out:** errors stay on the customer's phone.
- **Offer banner:** its code can't be reached by a test.
- **Looks and layout:** only "In season now" is checked against the CSS. Any other section could be hidden by a CSS change and every test would pass.
- **The shop sending you to the home page for Ask about this.**
- **Real sending:** the form's sending is faked; no message reaches Ama yet.
- **Stale pages:** a page left open doesn't update until reloaded.

## Extra test

**"one broken feature on the home page doesn't stop the ones after it"** (`js/main.test.ts`).

- **The case:** `main.ts` runs each feature separately, so when the care guides broke on older phones, the rest of the home page still worked. Neither of our suites checked this.
- **What it does:** loads the real home page, makes the care guides throw the older-phone error, then checks that the message form, the easy-care answer and the "From" prices still appear, and that the error is logged.
- **Proof it works:** with one `try` around the whole loop instead of one per feature, the test fails.
