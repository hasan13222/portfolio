# Tasks

## 1. Test tooling

- [x] 1.1 Install dev dependencies `jest`, `jest-environment-jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` and `@playwright/test`, then run `npx playwright install chromium`. Verify: `npx jest --version` and `npx playwright --version` both print versions.
- [x] 1.2 Add `test`, `test:watch`, `test:coverage` and `test:e2e` scripts to `package.json`. Verify: `npm run` lists all four.
- [x] 1.3 Create `jest.config.js` per design. Use `next/jest` and set `TZ=UTC` at the top, `jsdom`, the setup file, the `@/` mapper, `testMatch` for `__tests__/**/*.test.{js,jsx}`, the `@tests/` mapper, `collectCoverageFrom` excluding `src/app/layout.js`, and the 80/80/80/70 threshold. Verify: `npx jest --listTests` runs without config errors.
- [x] 1.4 Create `jest.setup.js` with the `@testing-library/jest-dom` import, the `HTMLDialogElement` `showModal`/`close` stubs (`close` dispatches a `close` event) and a minimal `window.matchMedia` stub. Verify: a throwaway test calling `document.createElement("dialog").showModal()` passes, then delete it.
- [x] 1.5 Create `playwright.config.js` with `testDir: "./e2e"`, Chromium only, `webServer` (`npm run start` in CI, `npm run dev` locally; `reuseExistingServer: !process.env.CI`), `retries: process.env.CI ? 2 : 0` and `forbidOnly: !!process.env.CI`. Verify: `npx playwright test --list` loads the config without errors.
- [x] 1.6 Add the ESLint `overrides` entry (`env: { jest: true }` for `**/*.test.{js,jsx}`) and add `/test-results` and `/playwright-report` to `.gitignore`. Verify: `npm run lint` passes.
- [x] 1.7 Create `__tests__/fixtures.js` with summary, personal, education, experience, skills (mixed `type`s) and projects (one with `live_link`/`code_link`/`_b` features, one without), shaped like the API `data` payloads. Verify: the file imports cleanly in a later test.
- [x] 1.8 Add a "Testing" section to `README.md` listing `npm test`, `npm run test:coverage` and `npm run test:e2e`. Verify: each listed command exists in `package.json`.

## 2. Unit tests for `src/lib`

- [x] 2.1 Write `__tests__/lib/format.test.js`. For `formatDate`: falsy input gives "Present", an invalid date gives "", and `"2023-01-15"` gives "Jan 2023". For `age`: the day before, on, and after the birthday, with a frozen clock; null or invalid input gives `null`. Verify: `npx jest __tests__/lib/format` passes.
- [x] 2.2 Write `__tests__/lib/api.test.js` with a mocked `fetch` and a silenced `console.error`. Cover the URL plus `{ next: { revalidate } }` with the default 600 and a custom value; a return of `json.data`; and `null` for missing `data`, `!res.ok`, a rejected fetch and a throwing `res.json()`. Verify: the test passes and `fetch` is never called for real.
- [x] 2.3 Write `__tests__/lib/site.test.js`: every `navLinks` href starts with `#`, and every social link is `https://` and has an `Icon`. Verify: the test passes.

## 3. Component tests

- [x] 3.1 Write `__tests__/components/Section.test.jsx`: `Section` renders `id`, eyebrow and title, and `LoadError` includes `what`. Verify: the test passes.
- [x] 3.2 Write `__tests__/components/sections/Hero.test.jsx`: shows the summary fields, falls back to "Hi, I'm Jamil" on `null`, shows the portrait only with `picture`, the CV link has `download` and `href=cvPath`, and the social links render. Verify: the test passes.
- [x] 3.3 Write `__tests__/components/sections/About.test.jsx`. Cover: all-`null` props show a single `LoadError`; empty, null and undefined info values are omitted; Age uses a frozen clock; the Timeline shows `LoadError` for a non-array, nothing for `[]`, and "Present" for a missing `end_date`; the title is "About <name>" or "About me". Verify: the test passes.
- [x] 3.4 Write `Skills.test.jsx` and `SkillIcon.test.jsx`. Skills shows only `type === "programming"` and shows `LoadError` for a non-array. For SkillIcon: the decoded `src` contains `/techs/react.png`; an `error` event switches to initials ("Node.js" → "NJ", "HTML & CSS" → "HC"); an empty title shows "?". Verify: both tests pass.
- [x] 3.5 Write `Projects.test.jsx` and `ProjectCard.test.jsx`. Projects shows `LoadError` for a non-array and one card per project. For ProjectCard: "Details" opens the dialog and sets `body.style.overflow = "hidden"`; "Close" closes it and restores the overflow; a backdrop click closes it; features split on `_b`; the Live and Source links appear only when present. Verify: both tests pass.
- [x] 3.6 Write `ContactForm.test.jsx` with a mocked `fetch` and `userEvent`. Cover: the POST body and URL; "Sending…" with the button disabled while in flight; "Thanks!" and reset fields on success; the error on `success: false` and on a rejected fetch; a 15s fake-timer timeout with a signal-aware fetch mock that leads to the error. Verify: the test passes without hanging.
- [x] 3.7 Write `Contact.test.jsx`: the mailto link only when `email` is set, and the form renders. Verify: the test passes.
- [x] 3.8 Write `__tests__/components/Navbar.test.jsx` (inside `Providers` or with `ThemeToggle` mocked): the links render; the menu button toggles `#mobile-menu`, `aria-expanded` and the label; a mobile link click closes the menu. Verify: the test passes.
- [x] 3.9 Write `ThemeToggle.test.jsx` with `useTheme` mocked: the label and icon match the theme after mount, and a click calls `setTheme("light"|"dark")`. Also write `Providers.test.jsx`, which renders children inside `Providers`. Verify: both tests pass.
- [x] 3.10 Write `Footer.test.jsx`: the frozen-clock year and the social links. Verify: the test passes.

## 4. Page tests and coverage gate

- [x] 4.1 Write `__tests__/app/page.test.jsx` with `@/lib/api` mocked. Cover: `render(await Home())` requests all 6 paths and renders the sections with fixture data; the all-`null` case renders the fallbacks; `generateMetadata` builds the title and OG fields from the summary, falls back to defaults on `null`, and omits `images` without a picture. Verify: the test passes.
- [x] 4.2 Run `npm run test:coverage` and fill any gaps with real tests until it passes the threshold. Then add an untested function in `src/lib`, confirm the run fails, and remove it. Verify: the final run passes.
- [x] 4.3 Raise `coverageThreshold` in `jest.config.js` to just below the actual numbers. Verify: `npm run test:coverage` still passes.
- [x] 4.4 Remove the "The test suite is being added per `plan.md`…" line from `CLAUDE.md`. Verify: `npm test` and `npm run lint` pass.

## 5. End-to-end tests

- [x] 5.1 Write `e2e/home.spec.js`: an `h1` exists, `#about`/`#skills`/`#projects`/`#contact` exist, and a nav link click updates the hash. Verify: `npx playwright test e2e/home.spec.js` passes.
- [x] 5.2 Write `e2e/theme.spec.js`: the toggle flips the `dark` class on `<html>` and the choice persists after a reload. Verify: the spec passes.
- [x] 5.3 Write `e2e/mobile-nav.spec.js` at a 375px viewport: the menu opens, and a link click closes it. Verify: the spec passes.
- [x] 5.4 Write `e2e/projects.spec.js`: when a card exists, "Details" opens the dialog, and Esc closes it and restores `body` overflow; with zero cards, it skips. Verify: the spec passes.
- [x] 5.5 Write `e2e/contact.spec.js` with `page.route("**/send-email")`. Cover: a mocked success shows the thank-you message, a mocked failure shows the error, and an empty submit is blocked with the route never hit. Verify: the spec passes and no real email is sent.
- [x] 5.6 Write `e2e/redirects.spec.js`: `/about`, `/skills`, `/projects` and `/contact` land on `/#<section>`, and `/services` lands on `/`. Verify: the spec passes.
- [x] 5.7 Run the full `npm run test:e2e` locally. Verify: all specs pass in Chromium.

## 6. CI workflow

- [x] 6.1 Create `.github/workflows/ci.yml` (`name: CI`), leaving `claude.yml` and `claude-code-review.yml` untouched. It runs on `pull_request` and on `push` to `main`, with `concurrency: { group: ${{ github.workflow }}-${{ github.ref }}, cancel-in-progress: true }`. Job `check`: checkout → Node 22 via `actions/setup-node@v4` with `cache: npm` → `npm ci` → lint → `npm run test:coverage -- --ci` → build. Verify: the YAML parses, GitHub's workflow editor shows no errors, and `git diff --stat` shows that neither Claude workflow changed.
- [x] 6.2 Add job `e2e` (`needs: check`): checkout, setup-node, `npm ci`, `npx playwright install --with-deps chromium`, build, `npm run test:e2e`, then upload `playwright-report/` with `actions/upload-artifact@v4` on failure. Verify: the YAML validates.
- [x] 6.3 Add the CI status badge to `README.md`. Verify: the badge URL points at `ci.yml` on this repo.
- [x] 6.4 Commit the `CLAUDE.md` testing-rules edit, already in the working tree, with this change. Verify: `git show HEAD:CLAUDE.md` on the branch includes the "Testing rules" section.
- [x] 6.5 Move `plan.md` to `docs/plans/archive/2026-12-13-test-suite.md`. Verify: `plan.md` no longer exists in the repo root and the archived file does.

## 7. Integration check

- [x] 7.1 Run `npm run lint`, `npm test`, `npm run test:coverage`, `npm run build` and `npm run test:e2e` locally. Verify: all of them pass.
- [ ] 7.2 Push the branch and open a PR. Verify: the `check` and `e2e` jobs pass on GitHub, `check` appears as a status check, and the `claude-review` run from `claude-code-review.yml` was not cancelled by CI.

## Workflow follow-up

- Manual: in GitHub, open Settings → Branches and make `check` a required status check on `main`. Keep `e2e` non-required until it has proven stable, and keep `claude-review` non-required.
- Archive this OpenSpec change after the PR is merged.
