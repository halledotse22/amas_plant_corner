# EE-04 Shared Contract: Ama's Plant Corner

**For:** Halle and Johnson
**Status:** Agreed

## Why this exists

We are both building features 1 to 6 on our own branches and then merging. If we agree file names, IDs and function names before we start, the merge conflicts that are left will be about real choices (whose validation messages are clearer), not about two different names for the same thing. How each of us writes the code inside each file is still up to us.

## The features

1. Add the contact form back to the site, and make sure messages actually go somewhere.
2. Make the accessibility (display) feature look and work better.
3. What Ama sells: each card opens a page with only the items in that category.
4. Format the care guide.
5. Add JavaScript to the navigation.
6. Remove the Call button in the Find us card (the header Call button stays).
7. One additional improvement each (personal, must be different).

## 1. Files

```
js/main.js              entry point: imports every module and calls its init function
js/nav.js               feature 5: navigation
js/form.js              feature 1: form UI (validation, sending, success and error states)
js/send-message.js      feature 1: the ONLY file that talks to the form service
js/display.js           feature 2: display options (dim/theme)
js/shop.js              feature 3: reads ?category= and shows only that category
js/data/products.js     feature 3: one list of everything Ama sells
shop.html               feature 3: the category page (same header and footer as index.html)
images/products/        feature 3: one photo per item, named <item-id>.jpg
```

Feature 7 files are personal and named after the feature (see section 7). Johnson's FAQ is HTML and CSS only, so it adds no files. Halle's "Ask about this" button adds `js/ask-about.js`.

Both pages load the same script at the end of `<head>`:

```html
<script type="module" src="js/main.js"></script>
```

Module scripts are deferred, so the page is ready when they run.

## 2. Module rules

Each feature file exports one init function. `main.js` imports those functions and calls them. `main.js` holds no feature code itself.

```js
// js/nav.js
export function initNav() {
  const button = document.querySelector('[data-js="nav-toggle"]');
  if (!button) return; // not on this page, so do nothing
  button.addEventListener("click", () => {
    /* open or close the menu */
  });
}
```

```js
// js/main.js
import { initNav } from "./nav.js";
import { initContactForm } from "./form.js";
import { initDisplayOptions } from "./display.js";
import { initShop } from "./shop.js";
import { initAskAbout } from "./ask-about.js"; // Halle's feature 7

document.documentElement.classList.add("js");

initNav();
initContactForm();
initDisplayOptions();
initShop();
initAskAbout();
```

- Agreed function names: `initNav()`, `initContactForm()`, `initDisplayOptions()`, `initShop()`. Halle's feature 7 adds `initAskAbout()`.
- Each init function returns early if its element is not on the page. That is what lets one `main.js` serve both pages: on `index.html`, `initShop()` finds no shop grid and stops; on `shop.html`, `initContactForm()` finds no form and stops.
- Nothing runs when a file is imported. Only the init function does work.
- `send-message.js` exports `async function sendMessage(formData)`. It resolves when the message has been delivered and throws when it has not. `form.js` never calls `fetch` itself, so changing the form service only changes one file. Until we choose a form service, `sendMessage()` is a placeholder that resolves without sending anything.

## 3. HTML hooks

JavaScript finds elements by a `data-js` attribute, never by class.

```html
<button class="menu-toggle" data-js="nav-toggle" aria-expanded="false"></button>
```

- `class` is for CSS. It is safe to rename or restyle.
- `data-js` is for JavaScript. Check the JavaScript before changing it.

If one of us wrote `data-js="menu-btn"` and the other `data-js="nav-toggle"`, every one of those would conflict when we merge. Agreed names:

`nav-toggle`, `nav-menu`, `contact-form`, `contact-message`, `contact-status`, `theme-toggle`, `theme-status`, `shop-heading`, `shop-filter`, `shop-grid`, `shop-status`, `ask-about`, `contact-whatsapp`, `nav-close`

`contact-message` goes on the form's message box. Both of our forms need it, so Halle's "Ask about this" button (feature 7) works whichever form we keep.

`contact-whatsapp` goes on the "Chat with Ama on WhatsApp" button in Ask Ama. A form can use it to point that button at the customer's question when sending fails (section 6, feature 1). A form that adds its own WhatsApp link doesn't need it.

`nav-close` goes on a "Close menu" button inside the phone menu. With JavaScript, it replaces the no-JavaScript Close menu link. A menu that uses the `nav-toggle` button to close as well doesn't need it.

`ask-about` goes on the "Ask about this" button of every shop item, with the item's name in `data-product`:

```html
<button type="button" data-js="ask-about" data-product="Item name">
  Ask about this
</button>
```

Each shop builds its own items, so each shop adds this button. `js/ask-about.js` handles the clicks, so feature 7 works whichever shop we keep. The button stays hidden until `ask-about.js` adds `ask-about-ready` to `<html>`, so it never appears without working.

`main.js` adds `class="js"` to `<html>`. CSS uses it to hide the no-JavaScript fallbacks only when JavaScript is running:

```css
.js .menu-close {
  display: none;
}
```

The fallbacks stay in the code for visitors whose JavaScript fails to load: the `:target` menu, the `:has(#dim-page:checked)` dim switch, and `<details>` for the care guide.

## 4. Pages, section IDs and order

**`index.html`**, in this order:

1. Hero / Find us (`#find-us`)
2. What Ama sells (`#what-we-sell`), where the cards link to `shop.html`
3. Plant care tips (`#plant-care-tips`)
4. Questions people ask Ama (`#faq`), Johnson's feature 7. Halle's feature 7 lives on the shop items and the form, so it needs no section of its own.
5. About Ama and Ask Ama (`#ask-ama`), with the form inside as `#contact-form`
6. Footer

**`shop.html`**: the same header and footer. Navigation links on this page are written as `index.html#plant-care-tips` and so on, so they work from the second page.

## 5. Shared names and patterns

- **Theme storage:** `localStorage` key `apc-theme`, with values `"light"` or `"dark"`. With nothing saved, the page follows the phone's light or dark setting, and `data-theme` is not set. A saved choice is applied as `data-theme="light"` or `data-theme="dark"` on `<html>`.
- **Status messages:** an element with `role="status"`, updated by setting its `textContent`. Use this for form results, theme changes and shop messages.
- **Rendering data:** `createElement` and `textContent`, never `innerHTML` with data.
- **Button state:** `aria-pressed` on toggle buttons, `aria-expanded` on menu and disclosure buttons, `aria-current` for the current page or tab.

## 6. Feature scope

1. **Form:** name, email or phone, and message, each with a visible label. Validate before sending.
   - While sending, set `aria-disabled="true"` on the submit button, ignore repeat clicks, and show "Sending...". Not `disabled`: a disabled button loses keyboard focus, which sends it back to the top of the page.
   - On success, show a confirmation and reset the form.
   - On failure, keep what the customer typed, show the error and offer WhatsApp as a backup, with their question already typed in.
   - Always remove `aria-disabled` afterwards, so a second try works.
2. **Display options:** replace the checkbox with a single Dim on/off button (`aria-pressed`) and remember the choice across reloads. With nothing saved, it follows the phone's light or dark setting. A small inline script in `<head>` applies the saved theme before the page paints, so there is no flash of the wrong colours.
3. **What Ama sells category pages:**
   - **Category names, fixed:** `houseplants`, `pots`, `soil`. These are used in the links and in the data.
   - **Cards:** each card's `<h3>` becomes a link, for example `<a href="shop.html?category=pots">`. CSS stretches that link over the whole card, so the card is fully clickable but screen readers still hear one link.
   - **Data** in `js/data/products.js`:
     - `categories` holds a title and intro text for each category.
     - `products` is a list of `{ id, category, name, price, description, image, alt }`.
     - Prices are numbers in cedis, displayed as GH₵ with `Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS" })`.
   - **`initShop()`:**
     - It reads the category from the address bar with `URLSearchParams`.
     - For a known category, it sets the page heading and tab title, then lists only that category's items.
     - With no category or a wrong one (for example `?category=xyz`), it shows all three categories. It never shows a blank page.
     - If a category has no items, it shows "Nothing here right now, ask Ama" with a link to `index.html#ask-ama`.
   - **Category filter on `shop.html`:** a "Show" dropdown. Choosing a category filters the list without reloading and puts it in the address (`?category=pots`), so the Back button works and links can be shared. The status line says what is showing.
   - **Without JavaScript:** a `<noscript>` message points back to the home page and the Call or WhatsApp options.
   - **Photos:** one per item in `images/products/`, all the same shape, each under about 100 KB, with the alt text stored in the data. The images are generated; Ama's own photos replace them if she sends any.
   - **CI:** add `shop.html` to the html-validate step, because CI currently checks only `index.html`.
4. **Care guide formatting:** HTML and CSS only. Every guide gets the same structure: Light, Water, Watch out for. Keep `name="care-guide"` so only one opens at a time.
5. **Navigation:** a menu button with `aria-expanded`. It closes on Escape, an outside click or a link click, and focus goes back to the button. The section currently on screen is highlighted with `aria-current`.
6. **Remove the Call button in the Find us card**, next to Get directions. The header Call button stays: it is always reachable, so a second Call button further down only repeats it.

## 7. Feature 7 (personal, must be different)

- **Johnson: an FAQ, "Questions people ask Ama" (`#faq`).**
  - **What:** six questions in `<details>`, covering delivery, payment, ordering without coming in, returns, beginner plants and pet safety. HTML and CSS only, with a "Questions" link in the menu.
  - **Why:** the site says where and when, but nothing about delivery, payment or returns, so customers message Ama and wait, often after hours.
- **Halle: an "Ask about this" button.**
  - **What:** each item in the shop gets an "Ask about this" button. It opens the Ask Ama form with the message already started, for example "Hi Ama, I'd like to ask about the Medium moss green pot (18 cm).", and moves focus to the message box so the customer can add their question.
  - **Why:** customers often want to check stock, size or care before buying, and this saves them typing out what they are asking about.
  - **Files:** `js/ask-about.js` with `initAskAbout()`, using the shared `contact-message` hook (section 3).
  - **Works with either shop** through the `ask-about` hook (section 3). On `shop.html`, it goes to `index.html?ask=<item>#ask-ama` and starts the question in the form.

## 8. Git conventions (from EE-03)

- Branch from `develop` and open pull requests into `develop`. Branch names follow `type/short-description`, for example `feature/site-behaviour`.
- Use Conventional Commits: `feat(nav): ...`, `fix(form): ...`, `refactor(header): ...`, `docs: ...`.
- Before pushing, run `npm run lint`, the Prettier check and html-validate. CI must be green.
- Merge order: the first pull request that is approved merges. The second author rebases onto `develop`, resolves conflicts, and explains the choices made in the pull request description.
- Reviews: label each comment **Must fix before merge** or **Note for later**, and give the reason.

## 9. Decisions

1. **Form service:** decided for now. After the input passes validation, the form tells the customer their message has been sent, so it feels like it went somewhere, as the brief asks.
2. **Display control:** decided. A single Dim on/off button.
3. **Prettier for JavaScript:** decided, handled by #7. `prettier --check .` covers every `.js` file, the pre-commit hook formats JavaScript on commit, and CI runs the check. Nothing to add once #7 merges.
4. **Your feature 7:** decided. Johnson: an FAQ. Halle: an "Ask about this" button. See section 7.
5. **`main` vs `develop`:** GitHub Pages may be deploying from `main`, which is behind `develop`. Decided: once our feature pull requests are merged into `develop`, we open a pull request from `develop` into `main` before the demo.
6. **Item list:** decided. Neither of us has Ama's real stock list, so Halle wrote a sample list in `js/data/products.js` on `feature/shop-categories`: 15 items, five each in houseplants, pots and soil. We both use that file as it is, so the two branches don't conflict. If Ama sends her real stock list, it replaces the sample.
7. **Photo source:** decided. We generate the images, so they have the personality Ama has asked for since day one. If Ama sends her own photos, we use those instead. We both use the same files and file names.
