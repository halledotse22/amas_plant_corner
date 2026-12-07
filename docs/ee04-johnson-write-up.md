# EE-04 Write-up: Johnson

**Pair:** Halle (`halledotse22`) and Johnson (`JohnsonWalker-cmd`)
**Plan we agreed before starting:** [`docs/ee04-shared-contract.md`](https://github.com/halledotse22/amas_plant_corner/pull/9)

> **Status:** Halle and I each built features 1 to 5 on our own branches. We have not yet compared the two versions of each feature or chosen which one to keep. This write-up covers my versions and my review of Halle's. When we choose, the pull request for the version we drop is closed, and the one we keep is rebased onto `develop` with the choice explained in its description.

## My pull requests

| Feature                              | My pull request                                                         | Halle's pull request                                                    |
| ------------------------------------ | ----------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| 1. Ask Ama form                      | [#22](https://github.com/halledotse22/amas_plant_corner/pull/22)        | [#21](https://github.com/halledotse22/amas_plant_corner/pull/21)        |
| 2. Dim button                        | [#19](https://github.com/halledotse22/amas_plant_corner/pull/19)        | [#13](https://github.com/halledotse22/amas_plant_corner/pull/13)        |
| 3. What Ama sells category pages     | [#16](https://github.com/halledotse22/amas_plant_corner/pull/16)        | [#12](https://github.com/halledotse22/amas_plant_corner/pull/12)        |
| 4. Care guide format                 | [#17](https://github.com/halledotse22/amas_plant_corner/pull/17)        | [#14](https://github.com/halledotse22/amas_plant_corner/pull/14)        |
| 5. Navigation                        | [#18](https://github.com/halledotse22/amas_plant_corner/pull/18)        | [#15](https://github.com/halledotse22/amas_plant_corner/pull/15)        |
| 6. Remove the repeated Call button   | Not built: Halle's fix is already merged                                | [#11](https://github.com/halledotse22/amas_plant_corner/pull/11)        |
| 7. My own improvement: FAQ           | [#20](https://github.com/halledotse22/amas_plant_corner/pull/20)        | Her own: "Ask about this" ([#23](https://github.com/halledotse22/amas_plant_corner/pull/23)) |

## 1. What I found on the site

The site loaded and looked finished, but nothing a customer tried to do worked:

- **The form went nowhere.** The Lab form reloaded the page and sent nothing, and it had since been taken off the page. This is exactly the problem Ama describes: customers say they sent her a message and never heard back.
- **The menu wasn't a real button.** On phones, the menu was a `:target` link. Screen readers couldn't tell whether it was open, it didn't close with Escape or an outside click, and nothing showed which section you were in.
- **Dim forgot the choice.** "Dim this page" was a tick box that reset on every reload, so anyone who needs softer colours had to turn it on every visit. It was also hidden on phones already in dark mode.
- **The What Ama sells cards led nowhere.** The cards named houseplants, pots and soil, but a customer couldn't see what was actually for sale, or what anything cost.
- **The care guides were hard to scan.** Each guide was one paragraph covering different things in a different order. Tropical Plants had no light advice, and Outdoor Plants had no light advice and no warning.
- **The Find us card repeated the Call button** from the header.
- **Common questions had no answers.** Nothing on the site says whether Ama delivers, how to pay, or whether plants can be returned, so every customer with those questions has to message her and wait.

## 2. What I chose to address and why

Halle and I listed these findings together and turned them into the shared contract before writing any code. The contract fixes file names, `data-js` hooks, function names and the behaviour each feature must have. Then each of us built the features separately, so the reviews compare two real attempts at the same thing, and the merge conflicts that remain are about real choices.

- **Feature 1, the form,** comes first, because it is the problem Ama actually raised. A message must never seem to send and then go nowhere.
- **Features 2, 3 and 5** turn things that only looked interactive into things that work: a button that remembers, cards that open, and a menu that behaves like a menu.
- **Feature 4** is HTML and CSS only, but it is what makes the advice usable. A first-time plant owner can go straight to Water without reading the whole paragraph.
- **Feature 6** I didn't build. It was a one-line fix, and Halle's version ([#11](https://github.com/halledotse22/amas_plant_corner/pull/11)) was already merged, so a second copy would only cause a conflict.
- **Feature 7** is the FAQ (section 4). We checked our ideas with each other first so they don't overlap: mine answers questions before they are asked, and Halle's helps a customer ask about a specific item.

## 3. What the behaviour does under the surface

### Shared structure

- **One entry point.** Both pages load `js/main.js` as a module. It adds the `js` class to `<html>`, then calls one init function for each feature: `initNav()`, `initContactForm()`, `initDisplayOptions()` and `initShop()`. `main.js` contains no feature code itself.
- **Every init function stops when its element isn't on the page.** That is how one `main.js` serves both pages: on `index.html`, `initShop()` finds no shop grid and does nothing.
- **Nothing runs on import.** Only the init function does work, so adding or removing a feature is a single line in `main.js`.
- **JavaScript finds elements by `data-js`, never by class.** Classes are for CSS and can be renamed safely, while a `data-js` hook tells the next person that JavaScript depends on it.
- **No-JavaScript fallbacks are kept.** The `:target` menu, the Dim tick box and `<details>` still work. CSS hides them only once the `js` class is on `<html>`, so if a script fails to load, the visitor gets the older version instead of a broken page.
- **Results are announced.** Form results, theme changes and shop messages are written into `role="status"` elements with `textContent`, so screen readers announce them.
- **Data is never inserted as HTML.** The shop builds each item with `createElement` and `textContent`, not `innerHTML`.

### Feature 1: Ask Ama form ([#22](https://github.com/halledotse22/amas_plant_corner/pull/22))

- **One rule per box.** Each box has a rule that returns an error message or nothing:
  - the name is required;
  - the reply box is checked as an email when it contains `@`, and otherwise as a phone number of 9 to 15 digits;
  - the question must be at least 5 characters.
- **Checked before sending.** Every box is checked first. Wrong boxes get `aria-invalid`, and each error is linked to its box with `aria-describedby`, so a screen reader reads the error with the box. Focus moves to the first wrong box, and the status says how many need fixing.
- **Errors clear as they're fixed.** A box marked wrong is checked again on every keystroke.
- **While sending,** the button gets `aria-disabled` and reads "Sending...". A second click is ignored, but keyboard focus stays on the button, which plain `disabled` would lose.
- **Only one file talks to the form service.** `js/send-message.js` exports `sendMessage(formData)`, and `js/form.js` never calls `fetch` itself, so connecting a real form service changes one file. For now `sendMessage()` is a placeholder that waits a second. It fails when the address has `?send=fail`, so the failure path can be tested.
- **On success,** a thank-you names the customer and the form clears.
- **On failure,** nothing typed is lost. The button is re-enabled, so a second try works, and a WhatsApp link opens with the customer's question already filled in, so the backup costs one tap, not retyping.
- **Without JavaScript** the form stays `hidden`, because it would have nowhere to send. The WhatsApp and Call buttons above it still work.

### Feature 2: Dim button ([#19](https://github.com/halledotse22/amas_plant_corner/pull/19))

- **One button.** The tick box is replaced by a single button with `aria-pressed`, drawn as a switch with CSS.
- **Remembered.** The choice is saved in `localStorage` under `apc-theme` as `"light"` or `"dark"`.
- **No flash.** A small inline script in `<head>` sets `data-theme` on `<html>` before the stylesheet applies, so a saved Dim choice never flashes light first. With nothing saved, or storage blocked, the page starts light, as the contract says.
- **Announced.** A status message says whether Dim is on or off.

### Feature 3: What Ama sells category pages ([#16](https://github.com/halledotse22/amas_plant_corner/pull/16))

- **Whole-card links.** Each card's heading is a link to `shop.html?category=...`, stretched over the card with CSS, so the whole card is clickable while screen readers hear one link.
- **One stock list.** The items come from `js/data/products.js`, Halle's sample list of 15 items, which we both use unchanged so the branches don't conflict.
- **Reading the category.** `initShop()` reads `?category=` with `URLSearchParams`. For a known category, it sets the heading and tab title and lists only those items.
- **Never a blank page.** With no category or a wrong one, all three categories show with a message. An empty category shows "Nothing here right now, ask Ama" with a link to the form.
- **Prices** use `Intl.NumberFormat` with GHS, so `30` shows as GH₵30.00.
- **Tabs are ordinary links** with `aria-current="page"`, so Back works and links can be shared.
- **Light photos.** The photos are resized to 800 × 800 and under 100 KB, because many customers browse on mobile data.

### Feature 4: Care guide format ([#17](https://github.com/halledotse22/amas_plant_corner/pull/17))

- **Same three parts in every guide.** Each guide is now a description list with the same three terms: Light, Water and Watch out for. Screen readers hear each label with its advice.
- **Layout.** A CSS grid stacks the parts on phones and puts them side by side from 768px.
- **One guide at a time.** The `<details name="care-guide">` markup is unchanged, so opening one guide closes the others, with no JavaScript.

### Feature 5: Navigation ([#18](https://github.com/halledotse22/amas_plant_corner/pull/18))

- **A real button.** The menu button reports its state with `aria-expanded`.
- **Closes the ways people expect:** on Escape (focus returns to the button), on a click outside, on choosing a section, and on tabbing out of the menu.
- **Shows where you are.** On scroll, at most once per frame, the section crossing the middle of the screen gets `aria-current` on its menu link. Ask Ama is too close to the bottom to reach the middle, so it is marked once the page is scrolled to the end.

## 4. My additional improvement: FAQ ([#20](https://github.com/halledotse22/amas_plant_corner/pull/20))

**What it is.** A "Questions people ask Ama" section (`#faq`) with the six questions customers ask most, each in a `<details>`:

- Do you deliver?
- How can I pay?
- Can I order without coming in?
- Can I return a plant?
- Which plants are easy for beginners?
- Are your plants safe for pets and children?

A "Questions" link is added to the menu. A line at the end points to the Ask Ama form for anything not covered.

**The gap it fills.** The site says where the shop is and when it opens, but nothing about delivery, payment, returns or which plants suit a customer. The only way to find out was to message Ama and wait, often after hours. Customers with pets or small children couldn't tell which plants are safe, so they either didn't buy or bought the wrong one.

**Why it belongs on the site permanently.** These questions never go away: every new customer has them. Answering them on the site gives customers the answer immediately, at any hour, and stops Ama typing the same replies on WhatsApp. When a policy changes, she updates one answer instead of repeating it in every chat. It also supports feature 1: with the common questions answered, the messages that reach the form are the ones that really need Ama.

**How it works.** HTML and CSS only, so it works with JavaScript off and there is nothing to break. More than one answer can be open at once, so customers can compare. The answers name plants from the shop's stock list.

## 5. My review of Halle's pull requests

I tested each pull request in the browser, from a separate copy of her branch, and checked it against the contract. Each comment is on the exact line it is about and labelled **Must fix before merge** or **Note for later**.

How I drew the line: **Must fix** is for something a customer would hit, something that fails silently, or something that breaks a rule we both agreed in the contract, because the other version follows that rule and the merge would leave the site inconsistent. **Note for later** is for something that works today but could be clearer, sturdier or easier to maintain, where waiting costs nothing.

### [#12](https://github.com/halledotse22/amas_plant_corner/pull/12): shop categories (feature 3)

- **Must fix:** it shows the categories on the same page, but the contract describes `shop.html` with `?category=`, so the two versions don't match and the home page cards have nowhere to link.
- **Must fix:** the "Ask about this" button has no click handler. A button that does nothing when pressed is exactly the kind of silent failure the brief warns about.
- **Must fix:** the photos are 1254 px and 165 to 537 KB, and the pothos photo isn't square (971 × 927). The contract says under about 100 KB, and on mobile data they load slowly and shift the layout.
- **Notes for later:**
  - the price formatting setting `maximumFractionDigits`;
  - `aria-live` used instead of the agreed `role="status"`;
  - the empty-category message isn't a link;
  - the pull request description no longer matches the code.

### [#13](https://github.com/halledotse22/amas_plant_corner/pull/13): Dim button (feature 2)

- **Must fix:** with nothing saved, it follows the phone's dark mode, while the contract says the page starts light. Her behaviour is arguably better. I suggested we update the contract rather than the code, but one of the two must change before merge, or our versions disagree.
- **Notes for later:**
  - `matchMedia` runs when the file is imported, against the contract's rule that nothing runs on import;
  - "This device will remember it" shows even when storage is blocked and nothing is saved.

### [#14](https://github.com/halledotse22/amas_plant_corner/pull/14): care guide format (feature 4)

**Nothing must be fixed.** It follows the contract and works with no JavaScript.

- **Notes for later:**
  - add `-webkit-mask` next to `mask` so the icons show in older Safari;
  - the "Hungry soil" label reads like a task rather than a warning.

### [#15](https://github.com/halledotse22/amas_plant_corner/pull/15): navigation (feature 5)

- **Must fix:** on a 1920 × 1080 screen, Ask Ama is never highlighted. Its top stops at 613 px, but the highlight only triggers between 486 and 540 px. The menu points to the wrong section for anyone who scrolls to the form.
- **Notes for later:**
  - after an outside click, focus isn't sent anywhere useful;
  - the `nav-close` hook isn't in the contract.

### [#21](https://github.com/halledotse22/amas_plant_corner/pull/21): Ask Ama form (feature 1)

**Nothing must be fixed. The implementation is sound.**

- Empty and wrong answers are caught, and focus moves to the right box.
- Errors clear as they're fixed.
- A second click while sending does nothing.
- A failed send keeps everything typed.
- A good send thanks the customer by name and clears the form, with nothing personal in the address bar.

All checks pass. The two places where she differs from the contract (`aria-disabled` instead of `disabled`, and pointing to the existing WhatsApp button) are reasoned and explained in her description.

- **Notes for later:**
  - "Please answer the question above." shows when only the phone or email is wrong, which sounds like the "Your question" box is the problem;
  - the contract should be updated to say `aria-disabled`;
  - a WhatsApp link with the question filled in would save retyping;
  - the failure test depends on the words "test-fail" in the customer's own message;
  - `console.info` prints the customer's name and phone or email.

## 6. Quality checks and conventions

- Every branch follows the EE-03 conventions:
  - it is branched from `develop`, with a pull request back into `develop`;
  - branch names use `type/short-description`;
  - commit messages use Conventional Commits, for example `feat(form): ...` and `fix(shop): ...`.
- `npm run check` (ESLint, Prettier and html-validate) and `npm run build` pass locally and in CI on every branch. html-validate now checks `shop.html` as well as `index.html`.
- Each pull request description explains what changed, why, how it works, how to test it, and what happens without JavaScript.

## 7. Still to do

- Compare each pair of pull requests with Halle and choose one per feature. Each choice and the reason for it will go in the pull request we keep.
- Merge in order. Every branch adds to `js/main.js`, `index.html` and `styles.css`, so whoever merges second rebases and keeps every init call in `main.js`.
- Update the contract where we agreed the code is better: the Dim starting theme and `aria-disabled` on the form button.
- Review Halle's feature 7 ([#23](https://github.com/halledotse22/amas_plant_corner/pull/23)).
- Connect a real form service in `js/send-message.js`. Until then, the form is a placeholder (contract section 9, item 1).
- Open the `develop` into `main` pull request before the demo, so GitHub Pages shows the finished site.
