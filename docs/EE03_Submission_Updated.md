# EE03 -- Version Control and Development Tooling

**Project:** Ama's Plant Corner\
**Student:** Johnson Saka\
**Pair:** Halle\
**Repository:** `https://github.com/halledotse22/amas_plant_corner`

------------------------------------------------------------------------

## 1. Written Explanation of the Project Setup

### Base-site decision: why we chose Halle’s website

Before setting up the shared project, Halle and I compared both versions of Ama’s Plant Corner using the four questions from the EE03 base-site decision activity. We wanted to choose the version that would be the most practical and least costly for two people to continue developing.

**1. Does each site build and run without errors?**

Both websites built and ran without errors. They are static websites that open in a browser, and both passed HTML validation and Prettier’s formatting check. This meant that the first question did not distinguish one site from the other.

**2. How many known FE01 and FE02 issues were still open?**

Halle’s website had no open FE01 or FE02 code issues. The issues identified in FE01 had been fixed before FE02, and the two findings from my FE02 audit of Halle’s site had also been addressed: the Ask Ama form that could not submit was replaced with WhatsApp and phone links, and the Facebook and Instagram links that did not lead to the business’s actual pages were removed.

My website still had four open items: three from FE01 and one from FE02. During my audit of Halle’s site, I had also identified two issues on my own site: the forms did not successfully submit or provide confirmation, and the social links led to Facebook and Instagram search pages rather than Ama’s actual pages.

**3. Could someone unfamiliar with the project navigate the folders?**

Halle’s repository had the website files at the top level, with coursework separated into `lab1/`, `lab2/`, and `evidence/`. Her README included instructions for viewing the site, links to documents, and a file map. My repository was also organised, with documents grouped under `docs/`, but a newcomer might not immediately expect to find the images inside the `css/` folder. Halle’s README and file map therefore made her repository easier for a new contributor to navigate.

**4. Which site would be cheaper to bring the other person’s best ideas into?**

Building on my website would have required addressing its four remaining issues and repeating accessibility work that was already completed on Halle’s site. That included the phone menu closing itself, fixes for layouts breaking when text was enlarged, removing the form that could not submit, and adding dark mode with its “Dim this page” switch. These changes would have affected much of `index.html` and `styles.css`.

It was more practical to build on Halle’s website and bring across selected improvements from mine. My strongest contributions were development-tooling improvements: a Husky and lint-staged pre-commit hook, Prettier as a pinned dependency, an `.editorconfig` file, and a `.gitattributes` file. These were self-contained configuration changes that could be added without rewriting the website pages.

**Decision**

We chose Halle’s website as the shared base because both sites ran successfully, but her version had no open FE01 or FE02 code issues, a clearer project structure and README, and a lower cost of integrating the useful work from my version. We agreed to build on her site and bring across my development-tooling improvements. This decision was based on the comparison rather than personal preference.

### Project structure

The repository is organized as follows:

``` text
.github/
  workflows/
evidence/
images/
lab1/
lab2/
README.md
index.html
styles.css
eslint.config.mjs
package.json
package-lock.json
```

-   `.github/workflows/` contains the GitHub Actions workflow used for
    automated checks.
-   `evidence/` stores evidence for the lab activities.
-   `images/` contains image assets used by the website.
-   `lab1/` and `lab2/` contain lab work.
-   `README.md` documents the project.
-   `index.html` contains the website's page structure.
-   `styles.css` controls the website's presentation.
-   `eslint.config.mjs` contains the ESLint configuration.
-   `package.json` defines project metadata, dependencies, and npm
    scripts.
-   `package-lock.json` records the resolved dependency versions for
    consistent installation.

This structure separates website content, styling, assets, lab work, and
development tooling so team members can locate and maintain files more
easily.

The repository's top level on the `main` branch:

![Repository file structure on the main branch](ee03/images/johnson/repo_structure.png)

### Conventions followed

We followed the AmaliTech branch strategy by keeping `main` and
`develop` as permanent branches and using short-lived branches for
individual tasks.

Branch names use lowercase words separated by hyphens and a purpose
prefix, for example:

-   `feature/plant-catalogue`
-   `chore/eslint-ci`

We used conventional commit messages to make the purpose of each change
clear, including:

-   `feat(catalogue): add dynamic plant product cards`
-   `ci: run ESLint on every push`
-   `chore: add package lock for CI`

Work was kept in task-specific branches and submitted through pull
requests to `develop`. This supports independent work, review, and
controlled integration.

The repository's branch list shows the two permanent branches (`main`
and `develop`) alongside short-lived, prefixed task branches, each linked
to its pull request.

![All branches in the repository, showing main, develop and prefixed task branches](ee03/images/johnson/branches.png)

### Configuration and why it matters

**ESLint** is configured through `eslint.config.mjs`. It checks
JavaScript for code-quality problems and potential errors. Having a
shared configuration means team members use the same linting rules.

**Prettier** was used to format the project consistently. Consistent
formatting reduces distracting differences in code reviews and makes the
code easier for teammates to read.

**GitHub Actions** runs the project's quality check automatically when
code is pushed. This gives the team feedback without relying only on
each developer remembering to run the check manually.

**npm scripts** provide named commands for project tasks, so developers
can use the same commands instead of remembering different command-line
instructions.

**`package-lock.json`** records the exact dependency resolution used by
npm. The CI workflow uses `npm ci`, which requires a lockfile and
installs from it. This helps make dependency installation repeatable.

**`.gitignore`** excludes files that should not be committed, such as
local or generated files that are not part of the shared source.

Together, these conventions and tools make collaboration more
predictable and help prevent avoidable quality and dependency issues.

------------------------------------------------------------------------

## 2. Working Project Setup

### Version control and branch management

I worked on the plant catalogue feature in `feature/plant-catalogue`. I
kept the catalogue work separate from the development workflow
improvement.

The ESLint CI improvement was isolated in a new branch,
`chore/eslint-ci`, created from the updated `develop` branch. I
cherry-picked the relevant CI commit from my feature branch so the
workflow change could be reviewed independently, without including
unrelated catalogue changes.

During the cherry-pick, Git reported a conflict involving
`package-lock.json`. The lockfile had been removed from the updated
`develop` branch, so I initially kept it deleted while completing the
cherry-pick.

The first CI run then failed because `npm ci` requires an existing
`package-lock.json` . I investigated the error,
generated a lockfile with `npm install`, committed the lockfile, and
pushed the fix.

This experience showed me that resolving a Git conflict is not only
about completing the Git operation. I also need to verify that the
resulting project can install its dependencies and run its checks.

My README and `index.html` changes in PRs #5 and #6 also caused merge
conflicts on Halle's `feature/seasonal-promotions` branch when she pulled
`develop` into it. She resolved both by keeping both sides' work.

![Merge conflict in README.md on feature/seasonal-promotions after pulling develop following PR #5](ee03/images/conflict_1.png)

![Merge conflicts in README.md and index.html on feature/seasonal-promotions after pulling develop following PR #6](ee03/images/conflict_2.png)

### Automated quality check and evidence

The GitHub Actions workflow installs dependencies using `npm ci` and
then runs ESLint. The workflow initially failed because the lockfile was
missing. After I added and committed the lockfile, the ESLint CI check
passed.

The successful GitHub Actions check is evidence that dependency
installation and the linting step completed successfully in CI.

**Run #26 — failed:** the first run on `chore/eslint-ci` failed because
`npm ci` could not find a committed `package-lock.json`.

![Website CI run 26 failing on chore/eslint-ci](ee03/images/johnson/ci_run_failed.png)

**Run #27 — passed:** after committing the lockfile, the `validate` job
completed successfully.

![Website CI run 27 passing on chore/eslint-ci](ee03/images/johnson/ci_run_passed.png)

The catalogue feature and the ESLint CI improvement were kept in
separate branches, allowing the team to review each change for its own
purpose.

### Build verification

The ESLint CI check passed. This confirms the automated linting workflow
worked; it does not, by itself, prove that a separate production build
command passed. The project build should be reported as successful only
if it was run and verified.

------------------------------------------------------------------------

## 3. Written Code Review of My Pair's Pull Request

**Pull request reviewed:** Halle's PR #3 -- Seasonal Promotion Banner\
**Base branch:** `develop`

I reviewed the seasonal promotion implementation, including the date
validation and the logic used to select the current promotion. I raised
the following findings as optional suggestions rather than
merge-blocking issues.

### Finding 1: Date validation checks the format but not whether the date exists

**Location:** `DATE_FORMAT` regular expression in `promotions.js`\
**Type:** Optional suggestion

The regular expression checks that the date follows the `YYYY-MM-DD`
shape. However, a string such as `2026-02-31` has the expected shape
even though that date does not exist.

I raised this as an optional suggestion because the current promotion
data uses valid dates and the format check provides some basic
validation. However, validating that the date is a real calendar date
would make the promotion logic more robust and help prevent incorrect
date values from being accepted in future updates.

### Finding 2: `.find()` selects only the first active promotion

**Location:** The `.find()` call in `findCurrentPromotion()`\
**Type:** Optional suggestion

The function uses `.find()` to return the first promotion whose date
range includes the current date. If two promotions are active at the
same time, only the first matching promotion will be selected.

I raised this as an optional clarification because the current behaviour
may be intentional if the project is designed to display only one
promotion at a time. If overlapping promotions are expected to be
supported, the implementation should define how to choose between them
or how to display multiple promotions.

### Review decision

I did not mark these findings as blocking because they do not prevent
the current implementation from displaying a promotion when the provided
data is valid and the promotion dates do not overlap. I explained the
conditions under which each issue could become a problem and suggested
improvements for future robustness.

This review helped me distinguish between an issue that must be
corrected for the PR to function correctly and an optional improvement
that depends on the intended requirements.

### Review evidence

**Finding 1 — date validation (`DATE_FORMAT`):** my non-blocking
suggestion and Halle's response adding `isRealDate()`.

![Review comment on DATE_FORMAT date validation in promotions.js](ee03/images/johnson/review_date_validation.png)

**Finding 2 — `findCurrentPromotion()` and overlapping promotions:** my
non-blocking question and Halle's clarification that the first matching
promotion wins.

![Review comment on findCurrentPromotion overlapping promotions in promotions.js](ee03/images/johnson/review_find_current_promotion.png)

------------------------------------------------------------------------

## 4. Development Workflow Improvement: ESLint in CI

### Improvement implemented

I improved the development workflow by configuring GitHub Actions to run
ESLint automatically on every push.

The change was isolated in the `chore/eslint-ci` branch and submitted as
a separate pull request. The workflow installs dependencies using
`npm ci` and runs ESLint as an automated quality check.

### Problem it solves

Without an automated check, developers may forget to run ESLint locally
or may use different local processes. Potential JavaScript quality
issues can then reach the shared branch and create additional review or
debugging work.

Running ESLint in CI makes the check part of the shared workflow and
provides consistent feedback when changes are pushed.

### Who it protects

-   **The developer making the change:** receives feedback about
    code-quality issues.
-   **The reviewer:** can focus review effort more effectively, with an
    automated lint check available.
-   **The team:** reduces the chance of avoidable code-quality problems
    entering the shared codebase.

### Implementation and testing

I created `chore/eslint-ci` from the updated `develop` branch and
cherry-picked the CI workflow change from my feature branch. This kept
the workflow improvement separate from the plant catalogue feature.

The first CI run failed because `npm ci` could not find a committed
lockfile. I generated `package-lock.json`, committed it, and pushed the
fix. The ESLint CI check then passed.

### Why this improvement should remain

I recommend keeping the ESLint CI check permanently because it makes
code-quality checking consistent and less dependent on individual
developer habits. It provides early feedback, supports the pull request
review process, and helps the team maintain a shared standard as the
project grows.

------------------------------------------------------------------------

## Conclusion

This work helped me practise using `main` and `develop` appropriately,
creating short-lived task branches, writing focused commits, isolating a
change with cherry-pick, resolving a conflict, and verifying the result
through CI.

I also practised reviewing a teammate's code by identifying potential
issues, explaining their impact, and deciding whether they should block
a merge or remain optional suggestions. The ESLint CI improvement
demonstrates how a small workflow change can protect the developer,
reviewer, and wider team.
