# EE-04 Write-up: Johnson

**Pair:** Halle (`halledotse22`) and Johnson (`JohnsonWalker-cmd`)
**Plan we agreed before starting:** [`docs/ee04-shared-contract.md`](https://github.com/halledotse22/amas_plant_corner/pull/9)

> **Status:** Halle and I each built features 1 to 5 on our own branches, reviewed each other's pull requests, and chose one version of each feature for the final site. The version we kept is marked in the table below. The pull request we didn't keep was closed with the reason, and the review comments on both stay visible.

## Pull requests

| Feature                            | Mine                                                             | Halle's                                                          | Kept         |
| ---------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- | ------------ |
| 1. Ask Ama form                    | [#22](https://github.com/halledotse22/amas_plant_corner/pull/22) | [#21](https://github.com/halledotse22/amas_plant_corner/pull/21) | _to fill in_ |
| 2. Dim button                      | [#19](https://github.com/halledotse22/amas_plant_corner/pull/19) | [#13](https://github.com/halledotse22/amas_plant_corner/pull/13) | _to fill in_ |
| 3. What Ama sells category pages   | [#16](https://github.com/halledotse22/amas_plant_corner/pull/16) | [#12](https://github.com/halledotse22/amas_plant_corner/pull/12) | _to fill in_ |
| 4. Care guide format               | [#17](https://github.com/halledotse22/amas_plant_corner/pull/17) | [#14](https://github.com/halledotse22/amas_plant_corner/pull/14) | _to fill in_ |
| 5. Navigation                      | [#18](https://github.com/halledotse22/amas_plant_corner/pull/18) | [#15](https://github.com/halledotse22/amas_plant_corner/pull/15) | _to fill in_ |
| 6. Remove the repeated Call button | Not built                                                        | [#11](https://github.com/halledotse22/amas_plant_corner/pull/11) | Halle's      |
| 7. Own improvement (each)          | FAQ, [#20](https://github.com/halledotse22/amas_plant_corner/pull/20) | Ask about this, [#23](https://github.com/halledotse22/amas_plant_corner/pull/23) | Both         |

Also: [#9](https://github.com/halledotse22/amas_plant_corner/pull/9), the shared contract, and `fix/code-review-findings`, the open findings from an automated code review.

## 1. What I found on the site

The site loaded and looked finished, but nothing a customer tried to do worked:

- **The form went nowhere.** The Lab form reloaded the page and sent nothing, and it had since been taken off the page. This is exactly what Ama describes: customers say they sent her a message and never heard back.
- **The menu wasn't a real button.** On phones, the menu was a `:target` link. Screen readers couldn't tell whether it was open, it didn't close with Escape or an outside click, and nothing showed which section you were in.
- **Dim forgot the choice.** "Dim this page" was a tick box that reset on every reload, and it was hidden on phones already in dark mode.
- **The What Ama sells cards led nowhere.** Customers could see three categories, but not what was for sale or what anything cost.
- **The care guides were hard to scan.** Each guide was one paragraph covering different things in a different order. Tropical Plants had no light advice, and Outdoor Plants had no light advice and no warning.
- **The Find us card repeated the Call button** from the header.
- **Common questions had no answers.** Nothing said whether Ama delivers, how to pay or whether plants can be returned, so every customer with those questions had to message her and wait.

## 2. What I chose to address and why

Halle and I listed these findings together and turned them into a shared contract before writing any code. It fixes file names, `data-js` hooks, function names and the behaviour each feature must have, so the merge conflicts left are about real choices, not two names for the same thing. Then each of us built the features separately, so each review compares two real attempts.

- **Feature 1, the form,** comes first: it is the problem Ama raised. A message must never seem to send and then go nowhere.
- **Features 2, 3 and 5** turn things that only looked interactive into things that work: a button that remembers, cards that open, and a menu that behaves like a menu.
- **Feature 4** is HTML and CSS only, but it makes the advice usable. A first-time plant owner can go straight to Water.
- **Feature 6** I didn't build. It was a one-line fix, and Halle's version was already merged, so a second copy would only cause a conflict.
- **Feature 7** is the FAQ (section 4). We checked our ideas first so they don't overlap: mine answers questions before they are asked, and Halle's helps a customer ask about one item.

The contract changed during review where the code was better than the plan, and each change is recorded on #9:

- **Dim** follows the phone's light or dark setting until the visitor chooses. Halle's version did this, and a dark-mode phone no longer gets a bright page first.
- **The form button** uses `aria-disabled`, not `disabled`, so keyboard focus stays on it while sending.
- **New shared hooks:** `ask-about` (each shop renders the button for Halle's feature 7), `contact-whatsapp` and `nav-close`.

## 3. What the behaviour does under the surface

### Shared structure

- **One entry point.** Both pages load `js/main.js` as a module. It adds the `js` class to `<html>`, then starts each feature through its init function. `main.js` holds no feature code.
- **Each feature starts inside `try/catch`.** The `js` class has already hidden the no-JavaScript fallbacks, so if one feature failed and stopped the rest, those features would be dead with no fallback.
- **Each init function stops when its element isn't on the page,** so one `main.js` serves both pages. Nothing runs when a file is imported.
- **JavaScript finds elements by `data-js`, never by class.** Classes are for CSS and safe to rename. A `data-js` hook tells the next person that code depends on it.
- **The fallbacks stay.** The `:target` menu, the Dim tick box and `<details>` still work if JavaScript fails to load.
- **Results are announced** in `role="status"` elements, and data is written with `textContent`, never `innerHTML`.

### Feature 1: Ask Ama form ([#22](https://github.com/halledotse22/amas_plant_corner/pull/22))

- **One rule per box.** The name is required. The reply box is checked as an email when it contains `@`, and otherwise as a phone number of 9 to 15 digits. The question needs at least 5 characters.
- **Checked before sending.** Wrong boxes get `aria-invalid`, and each error is linked to its box with `aria-describedby`, so a screen reader reads them together. Focus moves to the first wrong box. A box marked wrong is checked again as the customer types, so the error clears once it's fixed. The "!" before each error is hidden from screen readers, because the error's words already say what's wrong.
- **While sending,** the button gets `aria-disabled` and reads "Sending...", and repeat clicks are ignored.
- **Only one file talks to the form service.** `js/send-message.js` exports `sendMessage(formData)`, so connecting a real service changes one file. For now it's a placeholder that fails when the address has `?send=fail`, so the failure path can be tested.
- **On success,** a thank-you names the customer and the form clears.
- **On failure,** nothing typed is lost, the button works again, and a WhatsApp link opens with the question already typed in.

### Feature 2: Dim button ([#19](https://github.com/halledotse22/amas_plant_corner/pull/19))

- **One button** with `aria-pressed`, drawn as a switch with CSS.
- **Remembered** in `localStorage` under `apc-theme`, as `"light"` or `"dark"`.
- **No flash.** A small inline script in `<head>` applies a saved choice before the page is drawn. With nothing saved, or storage blocked, it leaves `data-theme` unset and the page follows the phone. The button follows the phone too, and keeps up if the phone switches.

### Feature 3: What Ama sells category pages ([#16](https://github.com/halledotse22/amas_plant_corner/pull/16))

- **Whole-card links.** Each card's heading links to `shop.html?category=...` and is stretched over the card with CSS, so screen readers still hear one link.
- **One stock list,** `js/data/products.js`, shared by both shops.
- **`initShop()`** reads `?category=` with `URLSearchParams`. A wrong or missing category shows everything, so the page is never blank, and an empty category links to the form.
- **Tabs are ordinary links** with `aria-current="page"`, so Back works and links can be shared.
- **Each item has an "Ask about this" button** (the `ask-about` hook). Halle's feature 7 handles the click, and the button stays hidden until her script is running, so it never appears without working.
- **Photos** are 800 × 800 and under 100 KB, because many customers browse on mobile data.

### Feature 4: Care guide format ([#17](https://github.com/halledotse22/amas_plant_corner/pull/17))

- **The same three parts in every guide:** Light, Water and Watch out for, as a description list, so screen readers hear each label with its advice.
- **Layout:** stacked on phones, side by side from 768px.
- **One guide at a time:** `<details name="care-guide">`, with no JavaScript.

### Feature 5: Navigation ([#18](https://github.com/halledotse22/amas_plant_corner/pull/18))

- **A real button** with `aria-expanded`, which turns into a ✕ while the menu is open.
- **Closes the ways people expect:** Escape (focus returns to the button), a click outside, choosing a section, or tabbing out.
- **Shows where you are.** On scroll, at most once per frame, the section crossing the middle of the screen gets `aria-current` on its link. Ask Ama is too close to the bottom to reach the middle, so it's marked once the page reaches the end.

## 4. My additional improvement: FAQ ([#20](https://github.com/halledotse22/amas_plant_corner/pull/20))

**What it is.** A "Questions people ask Ama" section (`#faq`) answering the six questions customers ask most: delivery, payment, ordering without coming in, returns, beginner plants, and plants safe for pets and children. Each is a `<details>`, there's a "Questions" link in the menu, and a line at the end points to the form for anything else.

**The gap it fills.** The site said where the shop is and when it opens, but nothing about delivery, payment, returns or which plants suit a customer. The only way to find out was to message Ama and wait, often after hours. Customers with pets or small children couldn't tell which plants were safe, so they either didn't buy or bought the wrong one.

**Why it belongs permanently.** These questions never go away: every new customer has them. Answering them on the site gives an answer straight away, at any hour, and saves Ama typing the same replies. When a policy changes, she updates one answer instead of repeating it in every chat. It also helps feature 1: the messages that reach the form are the ones that really need her.

**How it works.** HTML and CSS only, so it works with JavaScript off and has nothing to break. Several answers can be open at once, so customers can compare.

## 5. My review of Halle's pull requests

I tested each pull request in the browser from a separate copy of her branch and checked it against the contract. Each comment sits on the line it is about and is labelled **Must fix before merge** or **Note for later**. When she pushed fixes, I checked each one in the code and, where it changes behaviour, in the browser again.

**How I drew the line.** _Must fix_ is for something a customer would hit, something that fails silently, or something that breaks a rule we agreed in the contract, because the other version follows that rule and the merged site would be inconsistent. _Note for later_ is for something that works today but could be clearer, sturdier or easier to maintain, where waiting costs nothing.

### [#12](https://github.com/halledotse22/amas_plant_corner/pull/12): shop (feature 3)

- **Must fix:** the categories opened on the same page, but the contract describes `shop.html?category=`. _Resolved:_ rebuilt as category pages, and CI now checks `shop.html`.
- **Must fix:** the "Ask about this" button had no click handler, so it did nothing. _Resolved:_ it is hidden until her feature 7 script is running.
- **Must fix:** the photos were 165 to 537 KB, and one wasn't square. _Resolved:_ all are now 800 × 800 and under 100 KB.
- **Notes:** price rounding (`maximumFractionDigits: 0` would show GH₵12.50 as GH₵13), `aria-live` instead of `role="status"`, and the empty-category message not linking to the form. _All resolved._ Prices now use `trailingZeroDisplay: "stripIfInteger"`, which fits both our concerns.

### [#13](https://github.com/halledotse22/amas_plant_corner/pull/13): Dim (feature 2)

- **Must fix:** with nothing saved, the page followed the phone, but the contract said it starts light. Her way was better, so I suggested changing the contract. _Resolved:_ the contract changed, and my #19 now does the same.
- **Notes:** `matchMedia` ran when the file was imported, and "This device will remember it" showed even when storage was blocked. _Both resolved._

### [#14](https://github.com/halledotse22/amas_plant_corner/pull/14): care guide (feature 4)

**Nothing needed fixing before merge.** It follows the contract and works without JavaScript.

- **Notes:** add `-webkit-mask` so the icons show on older Android browsers instead of solid squares, and "Hungry soil" read like a task, not a warning. _Both resolved._

### [#15](https://github.com/halledotse22/amas_plant_corner/pull/15): navigation (feature 5)

- **Must fix:** on a 1920 × 1080 screen, Ask Ama was never highlighted. Its top stopped at 613 px, below the band that counts (486 to 540 px), so the menu pointed to the wrong section. _Resolved:_ retested at 1920 × 1080, and Ask Ama is marked at the bottom.
- **Notes:** focus was lost after an outside click, and `nav-close` wasn't in the contract. _Both resolved._ Retested at phone width: focus returns to Menu, and `nav-close` is now in the contract.

### [#21](https://github.com/halledotse22/amas_plant_corner/pull/21): Ask Ama form (feature 1)

**Nothing needed fixing before merge. The implementation was sound.** Empty and wrong answers were caught, focus moved to the right box, a second click while sending did nothing, a failed send kept everything typed, and nothing personal reached the address bar. Her two changes from the contract were reasoned, so the contract changed to match.

- **Notes:** the status said "answer the question above" when the phone box was wrong, the WhatsApp backup made customers retype their question, the failure test depended on the words "test-fail" in the customer's own message, and `console.info` printed the customer's name and phone. _All resolved,_ and retested on her latest commit.

## 6. Reviews of my pull requests

Halle's comments on my pull requests, and what changed:

- **#16 (must fix):** each shop item needed the shared "Ask about this" button. I added it, hidden until her script runs, and added the `ask-about` hook to the contract.
- **#17 (must fix):** Tropical Plants' Water part gave only humidity advice, so a first-time owner could mist the leaves and never water the soil. It now starts with the soil.
- **#19 (optional):** start each feature inside `try/catch`. Done.
- **#22 (optional):** screen readers read the "!" before each error aloud. It is now hidden from them.

## 7. Quality checks and conventions

- Every branch follows the EE-03 conventions: branched from `develop`, a pull request back into `develop`, names like `type/short-description`, and Conventional Commits such as `feat(form): ...` and `fix(shop): ...`.
- `npm run check` (ESLint, Prettier and html-validate) and `npm run build` pass locally and in CI on every branch. html-validate checks `shop.html` as well as `index.html`.
- Each pull request description says what changed, why, how it works, how to test it, and what happens without JavaScript.
