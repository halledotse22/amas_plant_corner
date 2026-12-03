# EE03 -- Version Control and Development Tooling

**Project:** Ama's Plant Corner\
**Student:** Halle Akosua Asantewaa Dotse\
**Pair:** Johnson Saka\
**Repository:** <https://github.com/halledotse22/amas_plant_corner>\
**My setup pull request:** [#7, `feature/pre-commit-checks`](https://github.com/halledotse22/amas_plant_corner/pull/7)\
**My feature pull request:** [#3, `feature/seasonal-promotions`](https://github.com/halledotse22/amas_plant_corner/pull/3)\
**Pull request I reviewed:** [#2, `feature/plant-catalogue`](https://github.com/halledotse22/amas_plant_corner/pull/2)

---

## 1. Written Explanation of the Project Setup

### Base-site decision: why we chose my website

Johnson and I ran both versions of Ama's Plant Corner through the four base-site questions. We wanted the version that would cost two people the least to keep building.

**1. Does each site build and run without errors?**

Yes, both do. Both are static pages that open in a browser, and both pass HTML validation and Prettier's check. This question did not separate them.

**2. How many known EE01 and EE02 issues are still open?**

My site has none open in the code. The EE01 issues were fixed before EE02. Both findings from Johnson's EE02 audit of my site are fixed: the Ask Ama form that could not send was replaced with WhatsApp and phone links, and the social links that went nowhere were removed. My EE02 feedback asked for more evidence in my audit document, not changes to the site.

By Johnson's count, his site had four open items: three from EE01 and one from EE02. My audit of his site found two of them: his forms send nowhere and give no confirmation, and his social links open Facebook and Instagram search pages instead of Ama's pages.

**3. Could a stranger find their way around the folders?**

In my repository, the site files sit at the top level and the coursework sits in `lab1/`, `lab2/` and `evidence/`. The README explains how to view the site and includes a file map. Johnson's repository is also organised, with documents under `docs/`, but a newcomer would not expect the images to be inside `css/`.

**4. Which site is cheaper to bring the other's best ideas into?**

This settled it. Building on Johnson's site meant closing his open items and then redoing my accessibility work: the phone menu that closes itself, the fixes for enlarged text, the removal of the broken form, and the "Dim this page" switch. That touches most of `index.html` and `styles.css`, so it would be close to a rewrite.

Going the other way was cheap. Johnson's strongest work is tooling: a Husky and lint-staged pre-commit hook, Prettier as a pinned dependency, `.editorconfig` and `.gitattributes`. These are small, self-contained files. Bringing them into my repository meant adding files, not rewriting pages.

**Decision**

We built on my site and brought Johnson's tooling across. My setup pull request, #7, does that. Johnson reached the same answer with the same four questions.

### Project structure

```text
.github/workflows/   CI workflow
.husky/              pre-commit hook
docs/                write-ups, including this one (docs/ee03/)
evidence/            screenshots and Lighthouse report from my EE02 audit
images/              photos used by the site
lab1/, lab2/         earlier coursework
index.html           the page
styles.css           the styles
promotions.js        the seasonal promotion banner
README.md            how to run the site, the documents and a file map
package.json         tools and npm scripts
package-lock.json    exact versions of every tool
config files         .prettierrc, .prettierignore, .htmlvalidate.json,
                     .lintstagedrc.json, eslint.config.mjs,
                     .editorconfig, .gitattributes, .gitignore
```

- The site files are at the top level because they are what a developer looks for first.
- Coursework and write-ups have their own folders. A change to the site and a change to a write-up never touch the same files, and the formatting tools can skip anything that is not code.
- The configuration files are at the root because that is where each tool looks for them. Husky and GitHub expect `.husky/` and `.github/workflows/`.

### Conventions followed

**Branches.** We keep two permanent branches:

- `main` is the live site. GitHub Pages serves it. Nothing reaches it except a release from `develop`, and nobody commits to it directly.
- `develop` holds reviewed work and only changes through pull requests.

All other work happens on short-lived branches created from `develop`:

- `feature/<name>` for new work, for example `feature/seasonal-promotions`
- lower case, hyphens, one job per branch

Why it matters: without this, a half-finished change, such as a promotion with no end date, would go straight onto Ama's live site. One job per branch also means an unfinished feature never blocks the other person.

**Commits.** Messages follow `type(scope): subject`, for example:

- `chore(hooks): run checks before every commit with husky and lint-staged`
- `fix(promo): skip promotions with dates that do not exist`

Each commit does one thing. My setup is ten commits, not one. Why it matters: for example, when Ama's Christmas promotion ends, we can find the change by searching the log for `(promo)` and revert it without undoing anything else.

**Workflow.** Every change follows the same loop:

1. Switch to `develop` and pull it.
2. Create a branch from it and commit small changes.
3. Pull `develop` into the branch again and resolve conflicts, keeping both people's work.
4. Push and open a pull request into `develop` saying what it does, why, how it was tested and whether anything breaks.
5. The other person reviews it with labelled comments, each marked blocking or optional.
6. Once approved and CI passes, squash and merge, then delete the branch.

We never rebase or force-push a branch after its pull request is open. The other person may already have pulled it, and rewriting it would break their copy mid-review.

Johnson drew a diagram of this workflow, and I updated it to match the conventions and our branches:

![Our Git workflow. main holds stable, production-ready code and develop holds the latest development work. Each of us creates a feature branch from develop: feature/plant-catalogue and feature/seasonal-promotions. Each branch becomes a pull request to develop, and we review each other's. A pull request is squash-merged into develop after approval and once CI passes, and develop is merged into main for release. The eight steps: switch to develop and pull; create a feature or bugfix branch from develop; commit small changes as type(scope): subject, checked by the pre-commit hook; pull develop into your branch and resolve conflicts keeping both sides' work; push and open a pull request with what, why, how tested and breaking changes, with no rebasing or force-pushing after that; review each other's pull request with labelled comments marked blocking or optional; squash and merge after approval and passing CI, then delete the branch; merge develop into main for release, never committing straight to main.](images/git-workflow.png)

**Where we fell short.** We did not follow all of this from the start:

- Four branches used prefixes outside our branch types: `chore/add-eslint`, `chore/eslint-ci`, `docs/merge-conflict-practice` and `docs/lab-submission`.
- Pull requests #1, #4, #5 and #6 were merged with a merge commit instead of being squashed.
- Before `develop` existed, there were direct commits to `main`, and one of my early commits did not follow the message format.

We did not rewrite that history, because force-pushing a shared branch is the problem the conventions exist to prevent. My own branches and commits from #3 onwards follow the conventions.

### Configuration and why it matters

**Git and GitHub** record every change, who made it and why, and let two people work on the same files and combine the results. Without them, we would overwrite each other's work and could not undo a bad change.

**`package.json`** lists the tools and gives every task a named script. Tools are pinned to exact versions, for example Prettier 3.10.1, html-validate 11.23.0 and Husky 9.1.7, so nobody gets a new release by surprise.

**`package-lock.json`** records the exact version of every tool and everything they depend on. CI installs with `npm ci`, which follows it exactly. Without it, two machines can install different versions and get different results from the same code.

**`.gitignore`** stops Git tracking `node_modules/`, npm logs and system files such as `.DS_Store` and `Thumbs.db`. Without it, every pull request would be buried in thousands of installed files.

**ESLint** (`eslint.config.mjs`) reports likely JavaScript mistakes, such as a variable that is used but never defined. The site has no tests, so without it a typo would only show up when the banner or the product cards silently failed to appear.

**Prettier** (`.prettierrc`, `.prettierignore`) formats HTML, CSS, JavaScript, JSON and YAML the same way: 80-character lines, two-space indents, double quotes. It skips the lockfile, coursework and Markdown. Without it, a one-line change can arrive as fifty reformatted lines, and reformatting is a common cause of merge conflicts. Before my setup, it only checked HTML and CSS. It now covers the JavaScript too.

**html-validate** (`.htmlvalidate.json`) checks `index.html` for unclosed tags, duplicate `id` values and missing `alt` text. Broken HTML often still displays, but screen readers depend on correct structure. Its rules used to live inside the CI file. They are now in the repository, so the check is the same on every machine.

**The pre-commit hook** (Husky, lint-staged, `.lintstagedrc.json`) runs on every commit:

- `git diff --cached --check` refuses leftover conflict markers and broken whitespace.
- lint-staged runs ESLint, Prettier and html-validate on only the files being committed.

Without it, mistakes are only found after pushing, when CI fails minutes later. It can be skipped with `--no-verify`, so CI stays as the backstop.

**CI** (`.github/workflows/ci.yml`) runs on GitHub on every push to `main`, `develop`, `feature/` and `bugfix/` branches, and on every pull request into `main` or `develop`. It runs `npm ci`, then `npm run format:check`, `npm run validate` and `npm run lint`. A failure shows a red cross on the pull request. Without it, quality depends on each person remembering every check. Before my setup, CI downloaded "the latest" Prettier and html-validate on every run. It now uses the pinned versions.

**`.editorconfig`** sets two-space indents, UTF-8, a final newline and no trailing spaces in any editor. **`.gitattributes`** stores text files with Unix (LF) line endings and marks images as binary. Without them, a file saved on Windows can show every line as changed, which hides the real change and breaks Prettier's check.

**npm scripts** give each task one name: `npm start`, `npm run format`, `npm run format:check`, `npm run validate`, `npm run lint`, and `npm run check` for all three checks. A `prepare` script installs the hook during `npm install`. CI runs the same scripts we run.

### Getting started

A new developer runs two commands after cloning:

```bash
npm install   # installs the exact tool versions and the pre-commit hook
npm start     # serves the site at http://localhost:3000
```

The site has to be served, not opened from the folder, because browsers block JavaScript modules on `file://` pages.

---

## 2. Working Project Setup

### Version control and branch management

| Pull request | Branch | What it does |
| --- | --- | --- |
| #3 | `feature/seasonal-promotions` | The seasonal promotion banner, driven by `promotions.js` |
| #7 | `feature/pre-commit-checks` | The project setup: hook, Prettier, html-validate, npm scripts, editor settings and CI |
| This document's PR | `feature/ee03-submission` | This write-up, the diagram and the screenshots in `docs/ee03/images/` |

Each branch was created from `develop` and goes back only through a reviewed pull request. Each description says what, why, how it was tested and whether anything breaks.

My setup is ten small commits, so each one can be reviewed or reverted on its own:

```text
chore(git): add editorconfig, gitattributes and a fuller gitignore
chore(format): add prettier as a dev dependency with shared settings
style: format eslint config and ci workflow with prettier
chore(validate): keep html-validate rules in the repo
chore(scripts): add npm scripts to start the site and run the checks
chore(hooks): run checks before every commit with husky and lint-staged
ci: run the npm scripts with the locked tool versions
docs(readme): explain npm install, npm start and the checks
fix(hooks): add husky as a dev dependency so npm ci can install it
fix(ci): call the lint script by its correct name
```

The last two fix problems CI found. They are new commits, not rewritten history, because the pull request was already open.

### Resolving merge conflicts

Both conflicts came from pulling `develop` into my branch, as our workflow says. Both times I kept both sides.

**Conflict 1.** Johnson's PR #5 changed the README's "On your computer" line, which my branch had also changed. My version removed "no JavaScript", because my banner adds `promotions.js`. His reworded how to open the site. I kept his wording and my removal, and fixed a triple space in his line.

![The first merge conflict, after I pulled develop into my branch following pull request #5: the Git Bash terminal in VS Code reports "CONFLICT (content): Merge conflict in README.md", and the README is open above it with the conflicting line.](images/conflict_1.png)

I made one mistake here. I committed the resolution with the conflict markers still in the README, then removed them in [7b3d099](https://github.com/halledotse22/amas_plant_corner/commit/7b3d099b8c5cab577807bb68261cb6cc7b855288):

![GitHub's diff for commit 7b3d099: the lines with <<<<<<<, =======, >>>>>>> and the two versions of the README line in red, and the combined line in green.](images/conflict1fix.png)

That mistake is why my hook now runs `git diff --cached --check`.

**Conflict 2.** Johnson's PR #6 changed `README.md` and `index.html` again.

- README: I kept my `promotions.js` paragraph and "Updating seasonal promotions" section, and added his Google Fonts paragraph. In the file map I kept my `promotions.js` line and his longer description of `images/`.
- `index.html`: I kept my promotion banner and took his more detailed comment on the Dim switch.
- The only words dropped were ones the other change had made untrue, such as "The page uses only HTML and CSS".

![The second merge conflict, after I pulled develop into my branch following pull request #6: the Git Bash terminal reports merge conflicts in README.md and index.html.](images/conflict_2.png)

The resolution is commit [b93ba84](https://github.com/halledotse22/amas_plant_corner/commit/b93ba84a0130c43bd358e734d38def073c94250a).

### Automated quality checks and evidence

**Pre-commit hook.** To test it, I added a conflict marker line to the README and tried to commit it. The hook refused. I then removed the line, so nothing was committed.

![The pre-commit hook refusing a commit that contains conflict markers, with "leftover conflict marker" and "husky - pre-commit script failed".](images/hook_block.png)

**CI.** It passes on my setup pull request:

![The Checks panel on pull request #7: "Website CI / validate" passed twice with green ticks, once for the pull request (10 seconds) and once for the push (21 seconds).](images/ci_passing.png)

### What the setup caught

- **Husky missing.** The first CI run failed. I had run Husky through `npx` but never added it to `package.json`. It worked on my laptop, but CI starts from a clean machine and installs only what is written down. Adding it as a dev dependency fixed it.
- **A typo in CI.** The second run failed because I had written `npm run lints`, a script that does not exist. Only CI reads that file, so neither the hook nor `npm run check` could catch it.
- **Windows line endings.** On my laptop, Prettier flagged `.htmlvalidate.json` because VS Code saved it with Windows line endings. The copy on GitHub was correct because of `.gitattributes`, so CI passed.

### Build verification

CI installs everything from a clean machine with `npm ci` on every run, and it passes, so everything the project needs is written down. `node_modules/` is never committed; `npm install` rebuilds it.

---

## 3. Written Code Review of My Pair's Pull Request

**Pull request reviewed:** Johnson's PR #2 -- Plant catalogue (`feature/plant-catalogue`)\
**Base branch:** `develop`\
**Review thread:** [my comment on PR #2](https://github.com/halledotse22/amas_plant_corner/pull/2#discussion_r4702507182)

The pull request adds a catalogue whose product cards are built by JavaScript: `products.js` holds the plant data and `script.js` turns it into cards. I pulled the branch, opened it straight from the folder and then served it, and read the new HTML with screen reader users in mind.

My rule for labels: **blocking** means the change would break the site or its accessibility for customers; **optional** means it is worth doing, but nothing breaks for customers without it.

### Finding 1: The "Available Houseplants" heading can show with nothing under it

**Location:** the empty `<ul id="products-container">` in `index.html`, filled by `script.js`\
**Type:** issue, changed from blocking to optional

The heading and the empty list are in the HTML. The cards only appear once `script.js` runs. When I opened `index.html` straight from the folder, the browser blocked the `type="module"` script, so the page showed the heading over an empty space. A customer would see a section that looks broken, and a screen reader user would hear a heading followed by an empty list.

I first marked it blocking, because that would undo the accessibility work from EE02.

Johnson replied that he had tested with Live Server and the products rendered, and that customers reach the site through GitHub Pages, not from a folder. I served the site myself and the cards appeared. He was right: only developers meet the `file://` case. I changed the label to optional, explained why on the thread, and suggested a README line or code comment saying to preview the site with Live Server.

### Review decision

The finding stays optional rather than being dropped. It no longer affects customers, but it will confuse any developer who opens the file directly, and the fix is one line of documentation.

I learned that whether something is blocking depends on who it affects, not just on what I see on my screen. I should test the way the site is actually served before choosing a label.

---

## 4. Development Workflow Improvement: Branch Protection on `develop` and `main`

### Improvement implemented

I added a GitHub ruleset, "Protect develop and main", that turns our conventions into rules GitHub enforces. It applies to both permanent branches:

- **Require a pull request before merging, with 1 approval.** Nobody can push straight to `develop` or `main`, and nobody can merge their own work without the other person approving it.
- **Require conversation resolution.** A pull request cannot be merged while a review comment is still open.
- **Require the `validate` CI check to pass,** and require the branch to be up to date with its target first.
- **Block force pushes and deletions,** so shared history cannot be rewritten or lost.

The bypass list is empty, so the rules apply to me as the owner too.

The ruleset settings, in the order I set them up:

![The "Protect develop and main" ruleset settings, step 1 of 6 in the order I set them up.](images/protectionrules1.png)

![The "Protect develop and main" ruleset settings, step 2 of 6 in the order I set them up.](images/protectionrules2.png)

![The "Protect develop and main" ruleset settings, step 3 of 6 in the order I set them up.](images/protectionrules3.png)

![The "Protect develop and main" ruleset settings, step 4 of 6 in the order I set them up.](images/protectionrules4.png)

![The "Protect develop and main" ruleset settings, step 5 of 6 in the order I set them up.](images/protectionrules5.png)

![The "Protect develop and main" ruleset settings, step 6 of 6 in the order I set them up.](images/protectionrules6.png)

### Problem it solves

Until now, our conventions were promises. Nothing stopped anyone from breaking them, and in section 1 I listed where we did:

- There were direct commits to `main`. GitHub Pages serves `main`, so a direct commit goes straight onto Ama's live site, unreviewed.
- CI could fail and the pull request could still be merged. A red cross was advice, not a stop.
- A review could be skipped, or a comment left unanswered, and the merge button still worked.
- Anyone could force-push a shared branch and wipe out the other person's commits.

Each convention relied on someone remembering it. Busy or tired people forget.

### Who it protects

- **Ama and her customers:** nothing reaches the live site without a review and a passing check.
- **The other developer:** their commits cannot be overwritten by a force push, and they always get to review work before it lands.
- **The reviewer:** their comments have to be resolved before a merge, so feedback cannot be ignored.
- **The developer making the change:** pushing to the wrong branch by mistake is refused instead of going live.

### Implementation and testing

I set it up under Settings → Rules → Rulesets. There were two settings I deliberately left off:

- **Require linear history** and **squash-only merging** would block merging `develop` into `main` for a release, which our workflow depends on. We still squash feature branches into `develop` by convention.

I tested it in two ways.

**A direct push.** I made an empty test commit on `develop` and pushed it. GitHub refused it. I then removed the test commit from my laptop.

![The terminal after git push origin develop: GitHub rejects the push with "GH013: Repository rule violations found", "Changes must be made through a pull request".](images/protection_push_blocked.png)

**A pull request without approval.** On my setup pull request, #7, the merge button is disabled until Johnson approves it.

![The merge box on pull request #7: "Approval required. Request another review before this can merge." The checks bar is green, Approvals shows "1 still required", JohnsonWalker-cmd has been requested to review, and the Merge pull request button is greyed out.](images/protection_pr_blocked.png)

### Why this improvement should remain

- **It turns every convention in section 1 into a rule.** Direct commits, unreviewed merges, red CI and force pushes are now refused.
- **It makes the other checks count.** CI and code review were already in place. Now neither can be skipped.
- **It costs nothing.** It runs on GitHub with no code, no install and no extra time per change.

It has limits. With two people, one person being away blocks the other's merges, because nobody can approve their own work. It also cannot check that a review was careful, only that it happened. The up-to-date rule adds one step, pulling `develop` before merging, but that is already step 3 of our workflow.

---

## Conclusion

This lab moved our project from two people editing files to a shared setup with rules and checks. We chose the base site by comparing costs, not preferences. I brought my pair's tooling into my repository in small, reviewable commits. I resolved two real conflicts, keeping both sides, and turned my own mistake with conflict markers into a check that now runs on every commit. Reviewing Johnson's pull request, and changing my label after his reply, taught me to judge a finding by who it actually affects.
