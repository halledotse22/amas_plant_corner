# Applied JavaScript -- Written Explanation

**Project:** Ama's Plant Corner\
**Student:** Halle Akosua Asantewaa Dotse\
**Pair:** Johnson Saka\
**Repository:** <https://github.com/halledotse22/amas_plant_corner>\
**My pull requests (into `develop`):**

| Feature | Branch | Pull request | In `main` |
| --- | --- | --- | --- |
| 1. Ask Ama form | `feature/ask-ama-form` | [#21](https://github.com/halledotse22/amas_plant_corner/pull/21) | No: we kept Johnson's form ([#22](https://github.com/halledotse22/amas_plant_corner/pull/22)) |
| 2. Dim button | `feature/dim-button` | [#13](https://github.com/halledotse22/amas_plant_corner/pull/13) | Yes |
| 3. Shop categories | `feature/shop-categories` | [#12](https://github.com/halledotse22/amas_plant_corner/pull/12) | No: we kept Johnson's shop ([#16](https://github.com/halledotse22/amas_plant_corner/pull/16)) |
| 4. Care guides | `feature/care-guide-format` | [#14](https://github.com/halledotse22/amas_plant_corner/pull/14) | Yes |
| 5. Menu | `feature/nav-menu` | [#15](https://github.com/halledotse22/amas_plant_corner/pull/15) | Yes |
| 6. Remove the Find us Call | `feature/remove-find-us-call` | [#11](https://github.com/halledotse22/amas_plant_corner/pull/11) | Yes |
| 7. My improvement: Ask about this | `feature/ask-about-this` | [#23](https://github.com/halledotse22/amas_plant_corner/pull/23) | Yes |

Everything reached `main` together in the release pull request [#32](https://github.com/halledotse22/amas_plant_corner/pull/32), with Johnson's improvement (the FAQ) and mine.

**Pull requests I reviewed (Johnson's):** [#16](https://github.com/halledotse22/amas_plant_corner/pull/16) shop pages, [#17](https://github.com/halledotse22/amas_plant_corner/pull/17) care guides, [#18](https://github.com/halledotse22/amas_plant_corner/pull/18) menu, [#19](https://github.com/halledotse22/amas_plant_corner/pull/19) Dim, [#22](https://github.com/halledotse22/amas_plant_corner/pull/22) form, [#20](https://github.com/halledotse22/amas_plant_corner/pull/20) FAQ, [#24](https://github.com/halledotse22/amas_plant_corner/pull/24) Call button name, [#30](https://github.com/halledotse22/amas_plant_corner/pull/30) menu leftovers. The review is summarised in section 5.

---

## 1. What I found

I tested every control a customer can touch in Microsoft Edge on my Windows laptop with DevTools open, and on my iPhone. I did not change any code while testing. For anything that did not behave as a customer would expect, I worked through the four questions in order:

1. Is anything attached at all?
2. Is it attached and throwing?
3. Does it run and get undone?
4. Does it run and change nothing visible?

### Every control, one line each

#### The site as it is now

| # | Control | What I did | What happened | Console |
| --- | --- | --- | --- | --- |
| 1 | Skip to main content | Pressed Tab once after the page loaded, then Enter | Focus jumped past the header to the main content | Nothing new |
| 2 | Dim this page | Ticked it, then reloaded the page | The page dimmed straight away. After the reload it was unticked and bright again | Nothing new |
| 3 | Menu (phone width) | Tapped the menu button, then Close menu | The menu opened, then closed | Nothing new |
| 4 | Menu links | Opened the menu and tapped Shop, Care tips and Ask Ama | Each took me to its section | Nothing new |
| 5 | Call (top bar) | Tapped it on my iPhone | The phone offered to call 0244 000 000; tapping Call started the call | Nothing new |
| 6 | What we sell cards | Tried to tap each product card | None of them can be tapped | Nothing new |
| 7 | Care guides | Opened one guide, then another | The first closed when the second opened | Nothing new |
| 8 | Chat with Ama on WhatsApp | Tapped it on my iPhone | It opened WhatsApp's page to start a conversation | Nothing new |
| 9 | Or call Ama | Tapped it on my iPhone | The same call prompt as Call in the top bar | Nothing new |
| 10 | Ask Ama section | Looked for a way to leave a question on the site | There is none. The only options are WhatsApp or a phone call | Nothing new |
| 11 | Get directions | Tapped it | Google Maps opened in a new tab at 14 Okaishie Lane | Nothing new |

**The Ask Ama form I removed in EE02**, tested on the version from just before I removed it (the commit before `c413878`):

| # | What I did | What happened | Console |
| --- | --- | --- | --- |
| 12 | Filled in my name, phone number and question, and pressed Send question | The page reloaded, every field emptied, and no message appeared. The address bar now held my name, phone number and question | Nothing new |
| 13 | Pressed Send question with every field empty | The browser said "Please fill out this field" and did not send | Nothing new |
| 14 | Typed `abc` as the phone number and sent | Accepted: the page reloaded with `phone=abc` in the address | Nothing new |
| 15 | Typed only spaces as the question and sent | Accepted: the address showed `question=+++++++++++++`, one `+` for each space | Nothing new |

The only Console message on every visit was Edge's note "Images loaded lazily and replaced with placeholders. Load events are deferred." No control produced an error.

### Finding 1: the Ask Ama form looked as if it sent, but nothing reached Ama

| | |
| --- | --- |
| **Symptom** | A customer fills in their question, presses Send question, and the form empties with no message, so they think Ama has it. She never receives it. |
| **Evidence** | Event Listeners on the form: no `submit` listener. Console: nothing when I pressed Send. After sending, the address bar held everything I typed: `index.html?name=Halleeee&phone=0201112223&question=...#ask-ama`. |
| **Cause** | **Question 1, is anything attached at all? No.** Nothing handled the form, so the browser did its default. That showed up as **question 3, does it run and get undone?** The URL changed and the form cleared: the browser sent the answers to the page's own address and reloaded it. Nothing stopped the default, because there was no code to stop it. |
| **Not the cause** | I first thought the Console message was the form's error, because its link showed my name, phone number and question. It was Edge's note about lazy-loaded images. The link shows where a message came from: the page's address, which by then held my details, plus a line number, `:114`, which is a product image. It was unrelated to the form. |

![Row 12: after I pressed Send question, the Ask Ama form is empty and no message is shown, and the address bar holds my name, phone number and question.](images/finding12.png)

**What else this finding showed (rows 13 to 15).** The browser's `required` check stopped completely empty fields, but let through `abc` as a phone number and a question made only of spaces. `required` only checks that a box isn't empty, and spaces count as something. So even a form that did send could deliver a number Ama can't call back and a blank question. The details ending up in the address bar is also a privacy problem: a customer's phone number stays in that device's browser history.

![Row 13: I pressed Send question with every field empty, and the browser shows "Please fill out this field" on the first field.](images/finding13.png)

![Row 14: after sending with abc as the phone number, the address bar shows phone=abc, so the browser accepted it.](images/finding14.png)

![Row 15: after sending a question made only of spaces, the address bar shows question= followed by a row of plus signs, one for each space, so the browser accepted it.](images/finding15.png)

### Finding 2: Dim this page forgets the customer's choice

| | |
| --- | --- |
| **Symptom** | A customer who turns on Dim finds the page bright again every time they reload or come back. |
| **Evidence** | After a reload the box was unticked and the page bright. Console: nothing. |
| **Cause** | **Question 1, is anything attached at all? No.** The switch is a checkbox styled with CSS (`:has(#dim-page:checked)`). It works while the page is open, but no code saves the choice anywhere, so the browser starts fresh on every load. |
| **Not the cause** | The switch isn't broken. Ticking it dims the page straight away, exactly as it did in Lab 2. I built it with CSS only (:has(#dim-page:checked)) because JavaScript wasn't part of that lab. CSS can react to the tick, but it can't save anything, so remembering the choice was never possible without JavaScript. |

### A list the owner adds to: why delegation matters

Ama's stock is one list (`js/data/products.js`) that she will keep adding to. `shop.html` builds an item for each entry, and each item has an "Ask about this" button (my improvement).

Delegation is not an optimisation here, it is the correct implementation. Those buttons are made by `js/shop.js`, not written in the HTML. A listener attached to each button would only work if the buttons already existed when `js/ask-about.js` ran, and only until the shop rebuilt its list. Instead, one listener on the page checks which button was clicked (`event.target.closest(...)`). Without it, the buttons could look exactly right and do nothing when tapped, with nothing in the Console to say why. One listener also covers every item Ama adds later.

---

## 2. What I chose to address and why

Johnson and I agreed six features to build on our own branches, plus one improvement each. Each one answers something a customer runs into.

| # | Feature | What a customer runs into today | What it changes |
| --- | --- | --- | --- |
| 1 | **Bring back the Ask Ama form, working** | Finding 1: they can't ask on the site, and the old form failed silently | It checks each answer before sending, says "Sending…", then tells the customer it worked or that it didn't. On failure it keeps what they typed, and the WhatsApp button opens with their question already in it |
| 2 | **One Dim button that remembers** | Finding 2: the choice is lost on every visit. The switch also only appears when the phone is in light mode, so dark-mode phones can't switch to light | One on/off button for everyone, remembered on that device. Until they choose, the page follows the phone's own light or dark setting |
| 3 | **Category pages for What we sell** | Row 6: the cards can't be tapped, so customers can't see what Ama actually has | Each card opens `shop.html?category=…` with only that category's items. Tabs switch category, the Back button works, and a category can be shared as a link |
| 4 | **Format the care guides** | Each guide is a block of text, hard to scan on a phone | Every guide gets the same parts: Light, Water, Watch out for |
| 5 | **JavaScript for the menu** | Row 3: the menu works, but screen readers can't tell whether it's open | A real button that announces open or closed, closes on Escape or a tap outside, returns focus, and underlines the section on screen |
| 6 | **Remove the Call button in Find us** | Rows 5 and 9: two Call buttons near the top do the same thing | Keeps the header Call, which is always one tap away |
| 7 | **My improvement: Ask about this** | Section 4 below | Each item gets a button that starts the customer's question about it in the Ask Ama form |

Feature 6 was the first to reach `develop`. Johnson didn't build his own version, because it's a small fix, so he approved and merged my [#11](https://github.com/halledotse22/amas_plant_corner/pull/11). Every other feature had two versions, and we chose one of each when we merged, as the shared contract planned (the table at the top shows which). The pull requests we didn't keep were closed, and their review comments are still visible.

### How the contract changed during review

We agreed the shared contract ([#9](https://github.com/halledotse22/amas_plant_corner/pull/9)) before writing any code, so when we compared our versions we were comparing real choices. Where the code turned out better than the plan, we changed the contract instead of the code:

- **Dim follows the phone's light or dark setting until the visitor chooses.** The contract said the page should start light. My [#13](https://github.com/halledotse22/amas_plant_corner/pull/13) followed the phone instead; Johnson agreed it was better, so the contract changed and he updated his [#19](https://github.com/halledotse22/amas_plant_corner/pull/19) to match.
- **The form's button uses `aria-disabled`, not `disabled`, while sending,** so keyboard focus stays on it.
- **New shared hooks:** `ask-about` (so either shop could carry my improvement), `contact-whatsapp` and `nav-close`.

## 3. What the behaviour does under the surface

All the JavaScript loads through one file, `js/main.js`. It starts each feature inside `try`/`catch`, so if one feature breaks, the others still work: a bug in the menu can't take the form down with it.

### The Ask Ama form (`js/form.js`, `js/send-message.js`)

| What happens | Concept | What the customer experiences |
| --- | --- | --- |
| The form is `hidden` in the HTML and shown by JavaScript | Progressive enhancement | Without JavaScript the form has nowhere to send, so it doesn't appear. WhatsApp and Call still work. Nobody fills in a form that can't send |
| One `submit` listener calls `event.preventDefault()` | Stopping the browser's default | The page no longer reloads, and the customer's name and phone number never land in the address bar (Finding 1) |
| Each answer is trimmed, then checked with `value === ""` | Checking for empty, not falsy | A question of only spaces is caught (row 15). I check for an empty string rather than "falsy" on purpose: a form reports `"0"` as text, and a falsy check is the habit that would wrongly reject a real `0` |
| The phone or email must look like one: 9 to 15 digits, or an address like `name@example.com` | Validation before sending | `abc` is rejected (row 14), so Ama gets a way to reply |
| Errors appear under their field, linked with `aria-describedby`, and the field gets `aria-invalid` and a thicker border | Accessible errors | Screen readers read the error with the field. The error isn't shown by colour alone. Focus moves to the first field that needs fixing, and the status says "Please check the box above" |
| While sending, the button says "Sending…" and a `sending` flag ignores further clicks | Preventing double submits | A customer who taps twice sends one question, not two |
| `try` / `catch` / `finally` around `await sendMessage()` | Promises and async code | Success clears the form and says thank you. Failure keeps every answer and says what to do next. `finally` always resets the button, so a second try works |
| Messages go into a `role="status"` element with `textContent` | Live regions; text, not HTML | Screen readers hear "Sending…" and the result. Nothing a customer typed is ever treated as HTML |
| On failure, the existing "Chat with Ama on WhatsApp" button gets the customer's question added to its link (`encodeURIComponent`) | A real backup | They can send the same question on WhatsApp without typing it again |
| `sendMessage()` is a stub that waits, then fails on purpose only if the page was opened with `?send=fail` | A stub, with the failure path written first | I could test the failure path before any real service exists. What a customer types can never make it fail. It must be replaced with a real service before `develop` is merged into `main` |
| The stub logs only "Question received, but not sent anywhere yet." | Keeping personal details private | Names and phone numbers never appear in the browser's Console, just as they never appear in the address bar |

### Dim (`js/display.js` and a small script in `<head>`)

| What happens | Concept | What the customer experiences |
| --- | --- | --- |
| The choice is saved with `localStorage.setItem("apc-theme", …)` | Storage that survives a reload | Dim is still on when they come back (Finding 2) |
| A short script in `<head>` reads the saved choice before the page is drawn | Running before first paint | No white flash before the page dims |
| With nothing saved, `matchMedia("(prefers-color-scheme: dark)")` decides, and a `change` listener keeps the button in step. It runs inside `initDisplayOptions()`, so nothing runs when the file is imported | Following the device setting | The page matches their phone until they choose otherwise |
| The button uses `aria-pressed` and keeps the same label | Toggle button pattern | Screen readers hear "Dim this page, toggle button, pressed" |
| `localStorage` calls are wrapped in `try` / `catch`, and `save()` returns whether it worked | Defensive coding | In private modes that block storage, Dim still works, and the message only says "This device will remember it" when it really will |

### Shop pages (`shop.html`, `js/shop.js`)

| What happens | Concept | What the customer experiences |
| --- | --- | --- |
| Each card's name on the home page is a link to `shop.html?category=pots`, stretched over the whole card with CSS | Links, not script | The whole card can be tapped, screen readers hear one link per card, and it works without JavaScript |
| `initShop()` reads the category with `URLSearchParams` | Reading the address | The Back button steps through categories, and a category can be shared as a link |
| Only a category that's in the list is trusted (`Object.hasOwn`) | Defensive coding | A wrong address like `?category=xyz` shows everything with a message, never a blank page |
| The tab for the category on screen gets `aria-current="page"` | Showing where you are | Screen readers hear "current page" on the tab they're on |
| Item names are `h2` on one category and `h3` under each category on Everything | Heading structure | Screen-reader users get a sensible outline of the page |
| Items are built with `createElement` and `textContent` | Building the DOM safely | Nothing from the stock list or the address is ever treated as HTML |
| Prices use `Intl.NumberFormat("en-GH", { currency: "GHS", trailingZeroDisplay: "stripIfInteger" })` | Formatting numbers | Prices read GH₵30, and a price with pesewas keeps them: GH₵12.50 |
| A `<noscript>` message | Progressive enhancement | Without JavaScript, customers are pointed to the home page, Call and WhatsApp |

### The menu (`js/nav.js`)

| What happens | Concept | What the customer experiences |
| --- | --- | --- |
| A `<button>` with `aria-expanded` replaces the menu link when JavaScript runs | Disclosure button pattern | Screen readers hear whether the menu is open. Without JavaScript the old link menu still works |
| Listeners for Escape, a click outside, a link choice and tabbing out | Closing the way people expect | The menu never stays open over the page |
| Focus moves into the menu when it opens. It goes back to Menu after Escape, Close menu, or a click on an empty part of the page | Focus management | Keyboard users always know where they are |
| `IntersectionObserver` notes which section crosses the middle of the screen. At the bottom of the page the last link counts instead, checked on scroll at most once per frame (`requestAnimationFrame`) | Observing scroll position | The menu underlines the section they're reading (`aria-current`), including Ask Ama at the bottom of a tall screen |

### The care guides (HTML and CSS only)

Each guide is a `<details>` with `name="care-guide"`, so the browser itself opens one at a time, with no JavaScript to break. The three parts are a description list (`<dl>`, `<dt>`, `<dd>`), which is exactly what a label and its answer are, so screen readers announce them as a list. A small icon before each label (sun, drop, warning) is drawn with a CSS mask, written twice (`-webkit-mask` and `mask`) so it shows on older Android browsers too, instead of a solid square.

### Ask about this (`js/ask-about.js`)

| What happens | Concept | What the customer experiences |
| --- | --- | --- |
| One click listener on the whole page finds the button with `closest('[data-js="ask-about"]')` | Event delegation | It works on every item the shop builds, however many Ama adds |
| The buttons are hidden until `initAskAbout()` adds `ask-about-ready` to `<html>` | Progressive enhancement | A button that would do nothing never appears, even if the script fails to load |
| The item's name travels on the button as `data-product` | Data attributes | The question names exactly the item they were looking at |
| If the form is on another page, it goes to `index.html?ask=<item>#ask-ama`, reads the item with `URLSearchParams`, then removes it from the address with `history.replaceState` | Passing data between pages | It worked with either of our shops, so it didn't matter which we kept, and a reload doesn't add the item again |
| It adds to the question box instead of replacing it | Respecting user input | Nothing the customer typed is lost |
| It fires an `input` event after filling the box | Dispatching events | An old "Type your question for Ama." error clears, because the form re-checks |
| It scrolls the box under the top bar and puts the cursor at the end | Focus management | They can start typing straight away |

---

## 4. My improvement: Ask about this

### The gap

Ama's site has no checkout. A customer who likes something has to ask her first: is it in stock, how big is it really, does it come with a saucer, will it survive my flat? The site invites that ("Ask anything. No question is too small."), but it doesn't help them do it.

Picture a first-time plant owner on her phone, looking at pots. She likes one, goes back to the home page, scrolls down to Ask Ama, and has to remember and type which pot she meant. Ama sells a **medium moss green pot** and a **green ceramic pot**, so "the green one" isn't enough. Either Ama has to message back to ask which, or the customer gives up somewhere between the item and the form. That moment, between "I like this" and "I'll ask about it", is where Ama loses the sale.

### Who hits it

- **Customers**, every time they want to know more about something before buying, which is the only way to buy.
- **Ama**, every time a question arrives that doesn't say which item it is about, and she has to reply with a question instead of an answer.

### Why it belongs on the site permanently

- **It's the step between browsing and buying.** With no cart, asking is how a sale starts. This turns "I like that pot" into a question in one tap, while the customer still wants it.
- **Ama gets questions she can answer straight away.** Every message names the exact item, so she can reply with the price, stock or care advice without a back-and-forth. That saves her time on every enquiry and makes her look quick and helpful.
- **It fits how Ama works.** She built her shop on friendly advice for first-time plant owners. This makes asking her the easiest thing on the page.
- **It grows with her stock.** Every item she adds to her list gets the button automatically. Nobody has to maintain it.
- **It didn't depend on which shop we kept.** Both of our shops used the same button (the `ask-about` hook in the shared contract), so when we kept Johnson's shop, it worked with no changes.

If this feature is not implemented, it would put back the gap between seeing an item and asking about it, on a site where asking is the only way to buy.

---

## 5. My code review of Johnson's pull requests

Labels follow Conventional Comments. **issue (blocking)** means the contract's "Must fix before merge". **suggestion (optional)** and **nitpick (optional)** mean "Note for later".

| Pull request | Blocking | Optional | Outcome |
| --- | --- | --- | --- |
| [#16](https://github.com/halledotse22/amas_plant_corner/pull/16) shop pages | Items had no way to ask about them | Prices show pesewas (GH₵30.00) | Fixed: he added the shared "Ask about this" button. Approved and merged: we kept his shop |
| [#17](https://github.com/halledotse22/amas_plant_corner/pull/17) care guides | Tropical Plants' "Water" didn't say how to water them | List the new care advice for Ama to confirm; "inch" vs cm | Fixed in `07a8bba` with my wording. Approved; not merged, because we kept my care guides ([#14](https://github.com/halledotse22/amas_plant_corner/pull/14)) |
| [#18](https://github.com/halledotse22/amas_plant_corner/pull/18) menu | After opening the menu with the keyboard, Tab skipped past the menu | Focus lost after a click outside; `try`/`catch` in `main.js` | Not kept: only my menu ([#15](https://github.com/halledotse22/amas_plant_corner/pull/15)) is on the site. GitHub shows #18 as merged, because its branch was merged into my #15 while we resolved conflicts |
| [#19](https://github.com/halledotse22/amas_plant_corner/pull/19) Dim | None | Dark colours written three times; `try`/`catch` in `main.js` | He added `try`/`catch` in `6731a71`. Approved; not merged, because we kept my Dim button ([#13](https://github.com/halledotse22/amas_plant_corner/pull/13)) |
| [#22](https://github.com/halledotse22/amas_plant_corner/pull/22) form | None | Status box hidden while empty, so screen readers can miss "Sending…"; "Ama has your message" isn't true yet; "!" read aloud | "!" no longer read aloud (`a72c48c`), then removed completely in [#27](https://github.com/halledotse22/amas_plant_corner/pull/27). Approved and merged: we kept his form. The placeholder sender is listed as a known limitation in the release |
| [#20](https://github.com/halledotse22/amas_plant_corner/pull/20) FAQ (his improvement) | None | Open one question at a time; move the FAQ below Ask Ama | #20 was already merged, so he did both in [#28](https://github.com/halledotse22/amas_plant_corner/pull/28) (`25fbd6d`). Merged |
| [#24](https://github.com/halledotse22/amas_plant_corner/pull/24) Call button name | None | His README line on photo sizes was lost in a merge; the shop page's Call button had no name | Shop page fixed in `a2bf6e0`. Approved and merged |
| [#30](https://github.com/halledotse22/amas_plant_corner/pull/30) menu leftovers | None for the PR | The shop page had no menu on phones (already in develop, but blocking for the release) | Fixed in `ed14c25` before the release. Approved and merged |

**How I decided blocking or optional.** Blocking meant a customer could be stuck or harmed right away. Optional meant nothing breaks today: consistency, wording, or something that only matters before release, like the placeholder sender.

### Johnson's review of my pull requests

He tested each one in the browser against the contract, and checked again after each fix.

| Pull request | What he flagged | What I did |
| --- | --- | --- |
| [#12](https://github.com/halledotse22/amas_plant_corner/pull/12) shop | **Blocking:** categories opened on the same page, not `shop.html?category=`; the "Ask about this" button did nothing; photos were 165 to 537 KB and one wasn't square. **Optional:** prices could round wrongly (GH₵12.50 as GH₵13), `aria-live` instead of `role="status"`, and the empty-category message didn't link to the form | Fixed all of them: the button stays hidden until my feature 7 script runs, and every photo is now 800 × 800 and under 100 KB. We kept his shop ([#16](https://github.com/halledotse22/amas_plant_corner/pull/16)) |
| [#13](https://github.com/halledotse22/amas_plant_corner/pull/13) Dim | **Blocking:** it followed the phone's setting, but the contract said start light. **Optional:** `matchMedia` ran as soon as the file loaded; "This device will remember it" showed even when storage was blocked | We changed the contract, because following the phone was better. Fixed both optional points. Kept |
| [#14](https://github.com/halledotse22/amas_plant_corner/pull/14) care guides | **Optional:** the icons needed `-webkit-mask` for older Android browsers; "Hungry soil" read like a task, not a warning | Fixed both. Kept |
| [#15](https://github.com/halledotse22/amas_plant_corner/pull/15) menu | **Blocking:** on a 1920 × 1080 screen, Ask Ama was never marked as the current section. **Optional:** focus was lost after a click outside; `nav-close` wasn't in the contract | Fixed: Ask Ama is marked at the bottom of the page, and he retested at 1920 × 1080. `nav-close` was added to the contract. Kept |
| [#21](https://github.com/halledotse22/amas_plant_corner/pull/21) form | Nothing blocking. **Note for later:** one status message pointed to the wrong box; the WhatsApp backup made customers type their question again; the failure test depended on words in the message; `console.info` printed the customer's name and phone | Fixed all of them. We kept his form ([#22](https://github.com/halledotse22/amas_plant_corner/pull/22)) |
| [#23](https://github.com/halledotse22/amas_plant_corner/pull/23) Ask about this | **Blocking:** conflicts with `develop` in `index.html`, `styles.css` and `js/main.js`; the `scroll-margin-top` rule targeted `.field-group`, which the merged form doesn't use, so on a phone the question box stopped under the top bar. **Optional:** the description was out of date; `whatsappNumber` held a full URL | Merged `develop` in, with `initAskAbout` last in the `try`/`catch` list. The rule now targets the `contact-message` hook, and he retested at 390 px. Renamed to `whatsappUrl` and updated the description. Kept |

---

## 6. Quality checks and conventions

- **Branches:** every feature branch was made from `develop` and merged back through a pull request, named like `feature/short-description`, with Conventional Commit messages such as `feat(ask): …` and `fix(ask): …`.
- **Before each commit:** a pre-commit hook stops any commit with leftover conflict markers or trailing spaces, then checks only the staged files: ESLint and Prettier on JavaScript, Prettier on HTML, CSS, JSON and YAML, and html-validate on `index.html` and `shop.html`.
- **On every push:** CI runs the format check, html-validate on `index.html` and `shop.html`, ESLint, and the Vite build.
- **Release:** `develop` went into `main` through [#32](https://github.com/halledotse22/amas_plant_corner/pull/32), merged with a merge commit so the two branches stay in step.
- **Older history:** some early commits on `main` are messy. Moving the site out of the `amas_plant_corner-main` folder took a run of single-file renames, deletes and a restore, and one workflow change was committed with the shell command as its message, then reverted and committed again. I left them, because rewriting `main` would change the commit IDs this write-up cites and break my partner's copies. Every commit since follows the conventions above.
