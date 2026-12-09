# EE-04 Write-up: Johnson

**Pair:** Halle (`halledotse22`) and Johnson (`JohnsonWalker-cmd`)
**Shared contract:** [`docs/ee04-shared-contract.md`](https://github.com/halledotse22/amas_plant_corner/pull/9)

Halle and I each built features 1 to 5 on our own branches. We reviewed each other's pull requests and then kept one version of each feature. The pull requests we didn't keep were closed, and their review comments are still visible. GitHub shows my navigation PR, #18, as merged: its branch was merged into Halle's #15 while we resolved conflicts, but only Halle's menu code is on the site.

## Pull requests

| Feature                            | Mine                                                                  | Halle's                                                                          | Kept                                                 |
| ---------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 1. Ask Ama form                    | [#22](https://github.com/halledotse22/amas_plant_corner/pull/22)      | [#21](https://github.com/halledotse22/amas_plant_corner/pull/21)                 | Mine                                                 |
| 2. Dim button                      | [#19](https://github.com/halledotse22/amas_plant_corner/pull/19)      | [#13](https://github.com/halledotse22/amas_plant_corner/pull/13)                 | Halle's                                              |
| 3. What Ama sells category pages   | [#16](https://github.com/halledotse22/amas_plant_corner/pull/16)      | [#12](https://github.com/halledotse22/amas_plant_corner/pull/12)                 | Mine                                                 |
| 4. Care guide format               | [#17](https://github.com/halledotse22/amas_plant_corner/pull/17)      | [#14](https://github.com/halledotse22/amas_plant_corner/pull/14)                 | Halle's                                              |
| 5. Navigation                      | [#18](https://github.com/halledotse22/amas_plant_corner/pull/18)      | [#15](https://github.com/halledotse22/amas_plant_corner/pull/15)                 | Halle's                                              |
| 6. Remove the repeated Call button | Not built                                                             | [#11](https://github.com/halledotse22/amas_plant_corner/pull/11)                 | Halle's                                              |
| 7. Own improvement (each)          | FAQ, [#20](https://github.com/halledotse22/amas_plant_corner/pull/20) | Ask about this, [#23](https://github.com/halledotse22/amas_plant_corner/pull/23) | Both                                                 |

Follow-ups I made after the main merges:

- [#26](https://github.com/halledotse22/amas_plant_corner/pull/26): the shop page still had the old Dim tick box, so I gave it the same remembered Dim button as the home page.
- [#27](https://github.com/halledotse22/amas_plant_corner/pull/27): removed the "!" before each form error, because the error text already says what is wrong.
- [#28](https://github.com/halledotse22/amas_plant_corner/pull/28): the FAQ now opens one question at a time and sits below Ask Ama.

Still open: [#24](https://github.com/halledotse22/amas_plant_corner/pull/24), the findings from an automated code review.

## 1. My decisions

### What I found on the site

The site looked finished, but most of the things a customer would try to do did not work:

- **The form sent nothing.** The Lab form reloaded the page and had since been removed. This matches Ama's complaint that customers say they messaged her and never heard back.
- **The phone menu was a link, not a button.** Screen readers could not tell if it was open, and it did not close with Escape or a click outside.
- **Dim did not remember the choice.** It was a tick box that reset on every reload.
- **The What Ama sells cards went nowhere.** Customers could not see what was for sale or what it cost.
- **The care guides were hard to scan.** Each guide was one paragraph, and some were missing light advice or a warning.
- **The Find us card repeated the header's Call button.**
- **Common questions had no answers.** Nothing said if Ama delivers, how to pay or if plants can be returned.

### What I chose to address and why

Before writing any code, Halle and I agreed a shared contract. It sets the file names, `data-js` hooks, function names and the behaviour each feature must have. This meant that when we compared our versions, we were comparing real choices, not two names for the same thing.

- **Feature 1, the form,** came first, because it is the problem Ama raised. A message should never look sent when it was not.
- **Features 2, 3 and 5** make things that only looked interactive actually work.
- **Feature 4** needs only HTML and CSS, but it makes the advice easy to find.
- **Feature 6** I did not build. It was a one-line fix and Halle's version was already merged.
- **Feature 7** is my FAQ (section 4). Halle and I checked our ideas first so they would not overlap.

We changed the contract during review when the code turned out better than the plan:

- **Dim** follows the phone's light or dark setting until the visitor chooses. This came from Halle's version.
- **The form button** uses `aria-disabled` instead of `disabled`, so keyboard focus stays on it while sending.
- **New shared hooks:** `ask-about`, `contact-whatsapp` and `nav-close`.

### What the behaviour does under the surface

**Shared structure**

- Both pages load one script, `js/main.js`. It adds a `js` class to `<html>` and starts each feature through its init function.
- Each feature starts inside `try/catch`, so an error in one feature cannot stop the others.
- Each init function does nothing if its part of the page is missing. This lets one `main.js` work on both pages.
- JavaScript finds elements by `data-js`, not by class. Classes are for styling and can be renamed safely.
- The no-JavaScript versions still work: the `:target` menu, the Dim tick box and `<details>`.
- Results are announced in `role="status"` elements, and text is written with `textContent`, never `innerHTML`.

**Feature 1: Ask Ama form ([#22](https://github.com/halledotse22/amas_plant_corner/pull/22))**

- The name is required. The reply box is checked as an email if it contains `@`, and otherwise as a phone number of 9 to 15 digits. The question needs at least 5 characters.
- Wrong boxes get `aria-invalid`, and each error is linked to its box with `aria-describedby`. Focus moves to the first wrong box, and the error clears as soon as it is fixed.
- While sending, the button reads "Sending..." and extra clicks are ignored.
- Only `js/send-message.js` talks to the form service, so connecting a real service means changing one file. For now it is a placeholder that fails when the address contains `?send=fail`, so the failure can be tested.
- On success, a thank-you message uses the customer's name and the form clears.
- On failure, nothing typed is lost, and a WhatsApp link opens with the question already filled in.

**Feature 2: Dim button ([#19](https://github.com/halledotse22/amas_plant_corner/pull/19), not kept)**

- One button with `aria-pressed`, styled as a switch.
- The choice is saved in `localStorage` under `apc-theme`.
- A small script in `<head>` applies the saved choice before the page is drawn, so there is no flash.

**Feature 3: What Ama sells category pages ([#16](https://github.com/halledotse22/amas_plant_corner/pull/16))**

- Each card links to `shop.html?category=...`. The whole card can be clicked, but screen readers hear only one link.
- One stock list, `js/data/products.js`, is used by the shop page.
- `initShop()` reads the category from the address with `URLSearchParams`. A missing or wrong category shows everything, so the page is never blank.
- The category tabs are normal links, so the Back button works and links can be shared.
- Each item has an "Ask about this" button, which stays hidden until Halle's feature 7 script is running.
- Photos are 800 × 800 and under 100 KB, because many customers use mobile data.

**Feature 4: Care guide format ([#17](https://github.com/halledotse22/amas_plant_corner/pull/17), not kept)**

- Every guide has the same three parts: Light, Water and Watch out for.
- Only one guide opens at a time, using `<details name="care-guide">`, with no JavaScript.

**Feature 5: Navigation ([#18](https://github.com/halledotse22/amas_plant_corner/pull/18), not kept)**

- A real Menu button with `aria-expanded`.
- It closes on Escape, a click outside, choosing a section, or tabbing out.
- The link for the section on screen is marked with `aria-current`. Ask Ama is marked when the page reaches the bottom, because it is too short to reach the middle of the screen.

## 2. Quality checks and conventions

- Every branch follows our EE-03 conventions: created from `develop`, merged back through a pull request, named like `feature/short-description`, with Conventional Commit messages such as `feat(form): ...` and `fix(shop): ...`.
- `npm run check` (ESLint, Prettier and html-validate) and `npm run build` pass locally and in CI. html-validate checks both `index.html` and `shop.html`.
- Each pull request description explains what changed, why, how it works, how to test it, and what happens without JavaScript.

## 3. My review of Halle's pull requests

I tested each pull request in the browser and checked it against the contract. I labelled each comment **Blocking**, **Optional** or **Note for later**. When Halle pushed fixes, I checked them again.

**How I decided.** _Blocking_ means a customer would hit the problem, it fails silently, or it breaks a rule in our contract, so it must be fixed before merge. _Optional_ means it works today, but a small change would make it clearer, more accessible or easier to maintain; the author decides. _Note for later_ means it is worth knowing but doesn't belong in this pull request, so waiting costs nothing.

### [#12](https://github.com/halledotse22/amas_plant_corner/pull/12): shop (feature 3)

- **Blocking:** the categories opened on the same page, but the contract says `shop.html?category=`. _Fixed._
- **Blocking:** the "Ask about this" button did nothing when clicked. _Fixed:_ it is hidden until her feature 7 script runs.
- **Blocking:** the photos were 165 to 537 KB, and one was not square. _Fixed:_ all are now 800 × 800 and under 100 KB.
- **Optional:** prices could round wrongly (GH₵12.50 would show as GH₵13), it used `aria-live` instead of `role="status"`, and the empty-category message did not link to the form. _All fixed._

### [#13](https://github.com/halledotse22/amas_plant_corner/pull/13): Dim (feature 2)

- **Blocking:** the page followed the phone's setting, but the contract said it should start light. Her way was better, so we changed the contract instead, and I updated my #19 to match.
- **Optional:** `matchMedia` ran as soon as the file loaded, and "This device will remember it" showed even when storage was blocked. _Both fixed._

### [#14](https://github.com/halledotse22/amas_plant_corner/pull/14): care guide (feature 4)

**Nothing blocking.** It follows the contract and works without JavaScript.

- **Optional:** the icons needed `-webkit-mask` to show on older Android browsers, and "Hungry soil" read like a task, not a warning. _Both fixed._

### [#15](https://github.com/halledotse22/amas_plant_corner/pull/15): navigation (feature 5)

- **Blocking:** on a 1920 × 1080 screen, Ask Ama was never marked as the current section. _Fixed:_ I retested at 1920 × 1080 and it is marked at the bottom of the page.
- **Optional:** focus was lost after a click outside the menu, and `nav-close` was not in the contract. _Both fixed._

### [#21](https://github.com/halledotse22/amas_plant_corner/pull/21): Ask Ama form (feature 1)

**Nothing blocking. The implementation was sound.** Empty and wrong answers were caught, focus moved to the right box, a second click while sending did nothing, a failed send kept everything typed, and no personal details appeared in the address bar.

- **Note for later:** one status message pointed to the wrong box, the WhatsApp backup made customers type their question again, the failure test depended on words in the customer's message, and `console.info` printed the customer's name and phone. _All fixed._

### [#23](https://github.com/halledotse22/amas_plant_corner/pull/23): Ask about this (Halle's feature 7)

I tested it with `develop` merged in, so with my shop page and form, on desktop and at 390 px wide. From `shop.html`, the button opened the home page with "Hi Ama, I have a question about the cream ceramic pot (15 cm)." already typed and the cursor at the end. A second item was added on a new line, the same item was not added twice, and an old error cleared.

- **Blocking:** the branch conflicted with `develop` in `index.html`, `styles.css` and `js/main.js`. _Fixed:_ `initAskAbout` is now last in the `try/catch` list.
- **Blocking:** the `scroll-margin-top` rule targeted `.field-group`, which the merged form doesn't use. On a phone, the question box stopped under the sticky top bar and its label was off screen. _Fixed:_ the rule now targets the `contact-message` hook, and I retested at 390 px.
- **Optional:** the description was out of date, and `whatsappNumber` held a full URL. _Fixed:_ renamed to `whatsappUrl`, and the description was updated.
- **Note for later:** the WhatsApp fallback could read its number from the page's WhatsApp link, once that link has the `contact-whatsapp` hook.

### Halle's review of my pull requests

- **#16 (blocking):** each shop item needed the shared "Ask about this" button. I added it and added the `ask-about` hook to the contract.
- **#17 (blocking):** the Tropical Plants Water advice only mentioned humidity, so a new owner might mist the leaves and never water the soil. It now starts with the soil.
- **#19 (optional):** start each feature inside `try/catch`. Done.
- **#20 (optional):** open one FAQ question at a time and move the FAQ below Ask Ama. #20 was already merged, so I did both in #28.
- **#22 (optional):** screen readers read the "!" before each error aloud. I removed the "!" completely in #27.

## 4. My additional improvement: FAQ ([#20](https://github.com/halledotse22/amas_plant_corner/pull/20), [#28](https://github.com/halledotse22/amas_plant_corner/pull/28))

**What it is.** A "Questions people ask Ama" section (`#faq`) that answers six common questions: delivery, payment, ordering without visiting, returns, plants for beginners, and plants that are safe for pets and children. It sits below Ask Ama, has a "Questions" link in the menu on both pages, and ends with "Question not here? Ask Ama above and she will reply."

**The gap it fills.** The site said where the shop is and when it opens, but nothing about delivery, payment, returns or which plants suit a customer. The only way to find out was to message Ama and wait, often outside opening hours. Customers with pets or small children could not tell which plants were safe.

**Why it should stay.** Every new customer has these questions. Answering them on the site gives an instant answer at any time and saves Ama from typing the same replies. If a policy changes, she updates one answer. It also helps the form: the messages Ama receives are the ones that really need her.

**How it works.** Each question is a `<details name="faq">`, so it needs only HTML and CSS and still works with JavaScript off. Opening one question closes the previous one, so answers do not pile up on a phone screen.

**Testing.** I opened "Do you deliver?" and then "How can I pay?", and only the second stayed open. "Ask Ama above" scrolls to the Ask Ama section, and the pre-commit checks pass.
