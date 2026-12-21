# Ama's Plant Corner

**Live site:** [https://halledotse22.github.io/amas_plant_corner/](https://halledotse22.github.io/amas_plant_corner/)

A rebuild of the website for Ama's Plant Corner, a small plant shop at 14 Okaishie Lane, Accra. Most of Ama's customers are first-time plant owners who find her on their phones while running errands nearby, so the page is built phone first and has one job: turn a phone search into a visit.

## How to view it

- **Online:** open the live site link above.
- **On your computer:** clone the repository and follow [Working on the code](#working-on-the-code). Opening `index.html` straight from the folder shows the page, but the scripts in `js/` do not run from a file, so the JavaScript features are missing.

The page is built with HTML and CSS, with JavaScript added on top. `promotions.js` shows the seasonal offer card, and `js/main.ts` loads the other features: the Dim button that remembers its setting, the phone menu button, the Ask Ama form, the shop page and the "Ask about this" buttons.

Without JavaScript, the home page still works. The FAQ opens with plain HTML, the phone menu opens with links and CSS, and the Dim tick box still works but forgets its setting. The care guides are built from the data by JavaScript, so without it a message offers WhatsApp and Call instead. The offer card and the Ask Ama form are hidden, and WhatsApp and Call still reach Ama. The shop page cannot list items without JavaScript, so it shows a message pointing to those instead.

**External dependency:** the two fonts (Lora and Nunito Sans) load from Google Fonts. If Google Fonts cannot be reached, for example offline, the browser falls back to the serif and sans-serif fonts set in `styles.css`, and the page still works.

## Not tested yet

- **The Dim this page switch has not been tested with a screen reader** (Narrator, NVDA, VoiceOver or TalkBack). What a screen reader should say ("Dim this page, toggle button, pressed") comes from the standard toggle button pattern, not from a test.
- **The Dim switch has not been tested on a real phone.** It was checked in desktop browsers, including DevTools phone sizes from 320 to 390px wide.
- **No one who is sensitive to light has tried it.** Whether the dark colours are comfortable enough is still a guess.

See the limitations in [lab2/write-up.md](lab2/write-up.md#limitations-and-future-work).

## Updating seasonal promotions

The offer card under the first screen of the home page (and at the top of the shop page) shows whichever promotion is running today, with a countdown of the days left. Promotions are listed in `promotions.js`. To add one, copy an entry, change the title, text, dates (written `year-month-day`) and, if you like, the picture, and open a pull request. The card appears on the start date and disappears after the end date by itself, so old promotions never need removing by hand. When no promotion is running, the card is hidden.

## Before launch

- **Replace the phone number.** 0244 000 000 is the placeholder number from the brief. It appears in the Call buttons and WhatsApp links in `index.html` and `shop.html`, and once in `js/contact.ts` for the scripts.
- **Add social links if wanted.** The Facebook and Instagram links were removed because Ama's real pages are not known.
- **Connect the Ask Ama form.** `js/send-message.ts` is a placeholder: it waits as a real send would, but sends nothing. Replace it with a real form service before launch, or customers' questions will not reach Ama.

## Working on the code

You need [Node.js](https://nodejs.org/) (version 22.22.1 or later, or 24.8 or later). Then two commands:

```bash
npm install
npm start
```

`npm install` installs the exact tool versions from `package-lock.json` and sets up the pre-commit hook. `npm start` starts Vite's development server at <http://localhost:5173> and reloads the page whenever you save a file. Use it rather than opening `index.html` from the folder: scripts loaded as modules do not run from a file.

| Command | What it does |
| --- | --- |
| `npm run check` | Runs the checks: formatting, HTML validation, ESLint, the TypeScript type check and the product data check |
| `npm run check:data` | Checks every product against the rules a type cannot check, such as a price above 0 and no two products with the same id |
| `npm run build` | Builds the finished site into `dist/` with Vite, as CI does |
| `npm run preview` | Serves the built `dist/` folder, to check it before release |
| `npm run format` | Fixes formatting with Prettier |
| `npm run lint` | Checks the JavaScript and TypeScript with ESLint |
| `npm run typecheck` | Checks the types with the TypeScript compiler (`tsc`), using the strict settings in `tsconfig.json` |
| `npm run validate` | Checks `index.html` and `shop.html` with html-validate |

Before each commit, the hook stops leftover conflict markers, fixes formatting and runs ESLint and html-validate on the files being committed. CI runs the same checks, including the type check and the product data check, on every push and pull request, then builds the site with `npm run build`.

**TypeScript (EE-05):** the code moved from JavaScript to TypeScript in small pull requests: the shared data first, then the shop, the care guides and the other scripts. `tsconfig.json` is strict; it still allows `.js` because one file, `promotions.js`, is still JavaScript on purpose (it's small, and Ama's offers are edited there), so the site builds and runs at every step. Vite builds the `.ts` files; `tsc` only checks them and writes nothing. The data shape both of us build to is in [docs/ee05-shared-contract.md](docs/ee05-shared-contract.md).

## Documents

| Document | What it covers |
| --- | --- |
| [lab1/decisions.md](lab1/decisions.md) | Diagnosis of the original site: each defect, its root cause and who it affects |
| [lab1/audit.md](lab1/audit.md) | Audit of the finished page: semantic HTML, accessibility and visual consistency, with measured contrast and the gaps that were left out |
| [lab1/improvement.md](lab1/improvement.md) | The additional improvement for Lab 1 (Chat with Ama on WhatsApp): what it is and why I added it |
| [lab2/write-up.md](lab2/write-up.md) | **What changed after my partner's audit, and why**, including the additional improvement for Lab 2 (dark mode and a "Dim this page" switch for people sensitive to light) |
| [lab2/partner_audit.md](lab2/partner_audit.md) and [lab2/testing_log.md](lab2/testing_log.md) | My accessibility audit of my partner's site, with screenshots in [evidence](evidence) |
| [docs/ee05-shared-contract.md](docs/ee05-shared-contract.md) | **EE-05:** the data shape Johnson and I agreed before either of us built anything |
| [docs/ee05/ee05-write-up.md](docs/ee05/ee05-write-up.md) | **EE-05: my written explanation**: what a plant is, what may and may not be missing, where the model is strict or permissive, and my improvement (In season now) |
| [docs/ee05/ee05-johnson-write-up.md](docs/ee05/ee05-johnson-write-up.md) | Johnson's EE-05 written explanation, with his improvement (the easy-care list) |

## Sketches

My hand-drawn sketch of the home page layout from Lab 1, which the page was built from.

![Sketch of the Ama's Plant Corner home page layout](<lab1/Ama's Plant Corner Sketch.png>)

## File map

```text
index.html          the home page
shop.html           the shop page: search, sort and a tick box per category; shop.html?category=pots opens with pots ticked
js/main.ts          entry point for both pages: imports each feature and calls its init function
js/display.ts       the Dim this page button, saved in localStorage
js/nav.ts           the phone menu button, and the underline on the section on screen
js/form.ts          checks the Ask Ama form and shows errors and the result
js/send-message.ts  sends the form; a placeholder until a form service is chosen
js/ask-about.ts     "Ask about this" buttons: start a question in the form, naming the item
js/contact.ts       Ama's WhatsApp number in one place, and the link that opens a chat with her
js/shop.ts          fills the shop page from js/data/products.ts, with what shownAs says for each item, and runs the search, sort and filters
js/catalogue.ts     which products a page can show: no problems, and not hidden by shownAs
js/in-season.ts     "In season now" on the home page: the seasonal plants Ama has in stock this month
js/care-tips.ts     the Plant care tips on the home page: one guide per group, from js/data/care-guides.ts
js/easy-care.ts     my EE-05 improvement: the easy plants in stock now, in the FAQ, linked to their care guides
js/from-prices.ts   the "From GH₵" price on each home page card, worked out from the products
js/data/            the shared data (EE-05 contract): types, products, care guides, checks and shownAs
styles.css          all styles: design tokens at the top, phone styles, then wider screens (768px and 900px), then the dark colours
promotions.js       the list of seasonal promotions and the script that shows the current one
images/             shop.jpg in the band at the top of the home page; plants.jpg, pots.jpg and soil.jpg for the category cards (plants.jpg also tops the shop page); ama.jpg for About Ama; CSS crops each one to fit its place
images/products/    one square 800 × 800 photo per shop item, named <item-id>.jpg; Ama's own photos replace them if she sends any
evidence/           screenshots and Lighthouse report for my audit of my partner's site
lab1/               Lab 1: building the page
  Ama's Plant Corner Sketch.png   the sketch
  decisions.md      diagnosis of the original site
  audit.md          audit of the finished page
  improvement.md    the Lab 1 additional improvement (WhatsApp)
lab2/               Lab 2: accessibility audit and fixes
  write-up.md       what changed after my partner's audit, and why
  partner_audit.md  my accessibility audit of my partner's site
  testing_log.md    the checks behind that audit
docs/               write-ups for later labs, with their screenshots
  ee05-shared-contract.md         the EE-05 data contract Johnson and I agreed before building
  ee05/ee05-write-up.md           my EE-05 write-up: the data model, what each decision prevents, and In season now
  ee05/ee05-johnson-write-up.md   Johnson's EE-05 write-up: how we described the data, and the easy-care filter
README.md           this file
scripts/check-data.ts   the product data check: fails CI if a product breaks a rule a type cannot check
package.json        the tools and npm scripts; package-lock.json pins their exact versions
.github/workflows/  CI: the checks and the Vite build that run on every push and pull request
.husky/pre-commit   the checks that run before every commit
.lintstagedrc.json  which check the hook runs on which kind of file
tsconfig.json       TypeScript settings: strict, JavaScript still allowed, types checked only
.prettierrc, .prettierignore, .htmlvalidate.json, eslint.config.mjs   settings for each check
.editorconfig, .gitattributes   indentation and line endings, the same on every machine
```

Not in the repository: `node_modules/` (recreated by `npm install`) and `dist/` (recreated by `npm run build`).
