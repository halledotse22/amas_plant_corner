# EE-06 investigation: "a page came up empty"

Investigated by Halle Dotse, 21 December 2026. Every attempt, with what I expected,
what happened and a screenshot, is in my [investigation log](investigation-log.md).
Row numbers below point to it.

**In one sentence:** It is a real fault, two in fact: I served the site the way
GitHub Pages did, changing one thing at a time, and the shop came up empty for
everyone from 16 to 17 December and still does on older phones. What would change
my mind is the customer's visit falling outside that window on a recent phone.

## Verdict

**Real fault, two of them.**

1. **From 16 December, 10:25 to about 15:59 on 17 December, the shop came up empty
   for every visitor on every phone.** GitHub Pages published the raw files, and
   browsers refused `js/main.ts`. It has been fixed since 17 December.
2. **On older phones, the shop still comes up empty today.** `shop.ts` uses
   `Object.hasOwn`, which browsers older than about 2021–2022 don't have. My failing
   test shows it, and the fix on this branch makes it pass.

I can't prove which of the two the customer ran into, because nobody knows when she
looked or what phone she used. Both give exactly "a page came up empty", and both
are silent: the customer sees a gap, and Ama never hears about it.

**What would change my mind:**

- If the customer's visit was outside the window of fault 1, and her phone is recent,
  neither fault explains it, and her visit stays not settled.
- If the shop still came up empty on a recent phone after these fixes, there is a
  third cause I haven't found.

## What the report says, and what nobody knows

The report is one sentence, second-hand. I split it into what was said, what it is
tempting to assume, and what nobody knows (log, section 1). The last column became
my list of things to check:

- which page
- which plant
- when
- which phone and browser
- how she got to the page

## How I investigated

I changed **one thing at a time** and wrote down what I expected **before** each try:

- **Where the site came from:** rows 1 to 3c and 11
- **Which page:** rows 1h to 3h
- **How the customer got there:** rows 3a, 3b and 4 to 7
- **The device:** rows 8 to 10 and 14
- **The data and the time:** rows 12 and 13

I served the site the way GitHub Pages does, with `.ts` files sent as `video/mp2t`.
For anything a browser can't change, such as a missing browser feature, I used a
Jest test.

I also had to check my own test tool. By default, `npx serve` drops anything after
`?` when it tidies an address. That made two working features look broken: the home
page category cards and "Ask about this" (rows 3a and 3b). With that one setting
turned off, both worked. Testing the test setup itself turned out to matter.

## Fault 1: the site published its raw TypeScript

**What the customer saw.** The shop showed its heading, then the footer, with no
items, no filter and no message (row 1, [screenshot](evidence/evi_1.png)). On the
home page, every part built by JavaScript was missing: "In season now", the care
guides, the Ask Ama form and the Dim switch (row 1h). The offer strip still showed,
because `promotions.js` was a plain script the browser could run. The `<noscript>`
message didn't show either, because JavaScript was on; it simply had nothing it could
run.

**Traced to its cause, one change at a time:**

| Row | The same code… | Result |
| --- | --- | --- |
| 2 | before TypeScript, served raw | works |
| 1 | the TypeScript release, served raw (as GitHub Pages did) | empty, with "MIME type of video/mp2t" for `main.ts` |
| 3 | the TypeScript release, built with Vite only | JavaScript runs, but the photos and the offer are missing (404) |
| 3c | the TypeScript release, built, with the photos and `promotions.js` copied in | everything works |

PR #58 moved the pages from `main.js` to `main.ts`. That is right for Vite, but
nothing built the site before GitHub Pages published it. Row 3 also shows that
building alone would not have been enough: the photos are named only inside
`products.ts`, so Vite doesn't copy them.

**When.** From PR #58 merging (16 December 2026, 10:25 UTC) until the first deploy
run after PR #61 (17 December, 15:49). GitHub Pages lets a browser keep its copy of a
page for 10 minutes (`max-age=600`, row 13), so some visitors could still see it until
about 15:59. Accra is on GMT, so these are Accra times too.

**The fix.** `.github/workflows/deploy.yml` builds the site and copies the photos in.
It went live with PR #61, and row 11 shows the live site working on 21 December.
There is no failing test for this fault on my branch, because the fix reached `main`
with the redesign before I started EE-06.

**Why nothing caught it:**

- Everyone, me included, tested with `npm start`. It builds the site as it serves it,
  so the problem never showed on our laptops.
- CI checks that the site **builds**. Nothing checked what GitHub Pages **publishes**.
- Nobody opened the live site after #58 merged.

## Fault 2: older phones can't read the shop's category

**What the customer sees.** The shop draws nothing (row 14). `isCategoryId` in
`shop.ts` calls `Object.hasOwn`, which Safari before 15.4 and Chrome before 93 don't
have. The error happens before the first item is drawn. `main.ts` catches it so that
the rest of the page still loads, but it only writes the error to the console, so the
customer is told nothing.

**Failing test first, then the fix:**

- The commit `test(shop): show the shop goes empty on older phones…` fails:
  `Expected: "13 items"`, `Received: ""`.
- The next commit, `fix(shop): …`, uses `Object.prototype.hasOwnProperty.call`, which
  every browser has, and the test passes ([failing](evidence/evi_14.png),
  [fixed](evidence/evi_14b.png)).
- The test "treats … toString as a category that does not exist" still passes after
  the fix. That keeps the reason `Object.hasOwn` was used in the first place.

**Who it affects.** Phones whose browser hasn't been updated since about 2021–2022,
including older iPhones and Android phones that open links in an out-of-date in-app
browser. Unlike fault 1, it was still live on 21 December, so it answers Ama's real
worry: it would keep happening to those customers, and she would never know.

**Compared with Johnson's investigation.** Johnson found this same cause on the live
site, and fixed it in my care guides and "From" prices on PR #64. He checked the live
site after 17 December, so he didn't see fault 1. I listed the older browser as
"still to check" until my test proved it. Neither investigation alone had the whole
picture.

## What did not make a page come up empty

Each of these either worked, or said why a space was empty and gave a next step:

- a category that doesn't exist (row 4)
- a capital letter in the category (row 5)
- a search with no match (row 6)
- a search for an item that has sold (row 12)
- the Back button (row 7)
- JavaScript off: the shop and the care guides explain themselves (row 8)
- a 320 px screen (row 9)
- a slow connection (row 10)

## Smaller things I noticed

- **"In season now" can show empty, and this one is in my own code.** With
  JavaScript off (row 8), and in any month with nothing in season, the section shows
  its heading and no plants. The code sets `hidden`, but `.section-stack
  { display: flex }` in `styles.css` overrides it. I found the cause while reviewing
  Johnson's tests, and raised it on #64 as blocking. Johnson added a test that loads the real
  styles.css, saw it fail, and fixed the CSS.
- **`?category=Pots` isn't recognised** and shows everything (row 5). Worth noting,
  not a fault.

## Limits of this investigation

- I can't know when the customer visited, or what phone she used.
- I tried Chrome and Edge only. Fault 2 is shown by removing `Object.hasOwn` in a test,
  not on a real old phone, so other missing features on those phones wouldn't show up.
- `npx serve` is close to GitHub Pages but not the same. Rows 3a and 3b show where it
  differs, and row 13 is checked on the live site itself.

## What should change

1. **Open the live site after every release.** Fault 1 was there for a day, and one
   look would have shown it.
2. **Keep the deploy workflow building and copying the photos in.** Without the copy
   step, the photos break (row 3).
3. **Never leave a silent gap.** A short line in the list area, such as "Loading what
   Ama sells…", which the script replaces, would have told the customer something
   during both faults.
4. **Let Ama find out.** Both errors stayed on the customer's phone. Sending caught
   errors somewhere Ama can see them would answer "I would never know".
