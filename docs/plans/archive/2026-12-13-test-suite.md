# Add a test suite: Jest + React Testing Library + Playwright

## Context
The portfolio has no tests; verification is only `npm run build` and `npm run lint`. You asked for tests covering the whole project. The chosen approach is:
- **Jest via `next/jest`** with React Testing Library for unit and component tests. These run fast, offline, with the backend mocked.
- **Playwright** for a small set of end-to-end tests in a real browser.

## 1. Tooling

**devDependencies:** `jest`, `jest-environment-jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@playwright/test`. Then run `npx playwright install chromium`.

**`package.json` scripts:**
- `"test": "jest"`
- `"test:watch": "jest --watch"`
- `"test:coverage": "jest --coverage"`
- `"test:e2e": "playwright test"`

**`jest.config.js`:**
- Use `nextJest({ dir: "./" })`. It handles SWC/JSX, CSS, `next/image` and `.env`.
- Set `testEnvironment: "jsdom"` and `setupFilesAfterEnv: ["<rootDir>/jest.setup.js"]`.
- Map the path alias: `moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" }`.
- Set `testPathIgnorePatterns: ["/node_modules/", "/e2e/"]`.
- Set `collectCoverageFrom: ["src/**/*.{js,jsx}", "!src/app/layout.js"]`. `layout.js` is left out because it only wires up `next/font`, metadata and `Providers`, and is awkward to render in jsdom.
- Set `coverageThreshold: { global: { lines: 80, statements: 80, functions: 80, branches: 70 } }`. This makes Jest fail when coverage drops, so new code without tests fails the run. After the first full suite lands, raise the numbers to just below the actual coverage, so the bar only ever goes up.
- Set `process.env.TZ = "UTC"` at the top, so date formatting gives the same result on any machine.

**`jest.setup.js`:**
- Import `@testing-library/jest-dom`.
- Add stubs for `HTMLDialogElement.prototype.showModal` and `close`, because jsdom does not implement them. `showModal` sets `open = true`. `close` sets `open = false` and dispatches a `close` event.

**`playwright.config.js`:**
- Tests live in `testDir: "./e2e"`.
- Run Chromium only.
- `webServer: { command: "npm run dev", url: "http://localhost:3000", reuseExistingServer: true }`.

**`.eslintrc.json`:** add an `overrides` entry with `env: { jest: true }` for `**/*.test.{js,jsx}`.

**`.gitignore`:** add `/test-results` and `/playwright-report`. `/coverage` is already there.

## 2. Unit tests (`src/lib/__tests__/`)
- **`format.test.js`**
  - `formatDate`:
    - A falsy value returns `"Present"`.
    - An invalid date returns `""`.
    - `"2023-01-15"` returns `"Jan 2023"`.
  - `age`:
    - Freeze "now" with `jest.useFakeTimers().setSystemTime(...)`.
    - Check the age the day before the birthday, on the birthday, and after it.
    - A null or invalid date returns `null`.
- **`api.test.js`**: mock `global.fetch` with `jest.fn()` and silence `console.error`. Check that `getData`:
  - Calls `https://portfolio-project-server.vercel.app/api/<path>` with `{ next: { revalidate } }`, where the default is 600.
  - Returns `json.data`.
  - Returns `null` when `data` is missing, when `!res.ok`, when `fetch` rejects, and when `res.json()` throws.
- **`site.test.js`**:
  - Every `navLinks` href is an `#anchor`.
  - The social links are `https` URLs and each has an `Icon`.

## 3. Component tests (`src/components/**/__tests__/`)
Write small fixture objects for summary, personal, education, experience, skills and projects in `src/test/fixtures.js`, so every test reuses them.

- **Section / LoadError:**
  - `Section` renders `id`, eyebrow and title.
  - `LoadError` includes "what".
- **Hero:**
  - Shows title, subtitle and description from `summary`.
  - Falls back to "Hi, I'm Jamil" when `summary` is `null`.
  - Renders the portrait only when `picture` is set.
  - The CV link has `download` and `href={cvPath}`.
  - Renders the social links.
- **About:**
  - All three props `null` shows a single `LoadError`.
  - The info list leaves out empty, null and undefined values.
  - The Age entry uses `age()`; freeze the date.
  - The Timeline:
    - Shows `LoadError` for a non-array.
    - Renders nothing for `[]`.
    - Renders date ranges, using "Present" when `end_date` is missing.
  - The title is "About <name>" or "About me".
- **Skills:**
  - Shows only `type === "programming"`.
  - Shows `LoadError` for a non-array.
- **SkillIcon:**
  - Renders an `<img>` with `src` containing `/techs/react.png`.
  - Firing the `error` event switches to initials: "Node.js" becomes "NJ" and "HTML & CSS" becomes "HC".
  - An empty title shows "?".
- **Projects / ProjectCard:**
  - Shows `LoadError` for a non-array and one card per project.
  - Clicking "Details" opens the dialog and sets `body.style.overflow = "hidden"`.
  - Clicking "Close" closes it and restores the overflow.
  - Features are split on `_b`.
  - The Live link and the Source code link appear only when present.
- **ContactForm:** mock `fetch` and use `userEvent`.
  - The POST body is `{name, email, message}` sent to the send-email URL.
  - The button shows "Sending…" and is disabled while the request is in flight.
  - On success, shows "Thanks!" and resets the fields.
  - `success: false` shows the error message.
  - A rejected fetch shows the error message.
  - Timeout: with fake timers, advance 15s and expect an abort that leads to the error message.
- **Contact:**
  - Shows the mailto link only when `email` is set.
  - Renders the form.
- **Navbar:**
  - Renders the nav links.
  - The menu button toggles `#mobile-menu`, `aria-expanded` and the label.
  - Clicking a mobile link closes the menu.
  - Mock `ThemeToggle`, or wrap the Navbar in `Providers`.
- **ThemeToggle:**
  - Mock `next-themes` `useTheme` to return `{ resolvedTheme, setTheme: jest.fn() }`.
  - The label and icon match the theme.
  - A click calls `setTheme("light")` or `setTheme("dark")`.
- **Footer:** shows the current year and the social links.
- **`src/app/__tests__/page.test.jsx`:** mock `@/lib/api`.
  - `Home` is async, so render it with `render(await Home())`.
  - Check that it requests all 6 paths and that the sections render with the data.
  - Check that the page still renders, with fallbacks, when every call returns `null`.
  - `generateMetadata`:
    - Builds the title and Open Graph fields from `summary`.
    - Falls back to the defaults on `null`.
    - Leaves out `images` when there is no picture.

## 4. E2E tests (`e2e/`)
Server-side fetches cannot be intercepted, so these tests use the live backend. They only assert structure, never specific content, so they stay stable when content changes.

- **`home.spec.js`:**
  - The page loads with an `h1`.
  - The sections `#about`, `#skills`, `#projects` and `#contact` exist.
  - Clicking a nav link updates the URL hash.
- **`theme.spec.js`:** clicking the theme toggle switches the `dark` class on `<html>`, and it persists after a reload.
- **`mobile-nav.spec.js`:** at a 375px viewport, the menu opens, then a link click closes it.
- **`projects.spec.js`:** if at least one card exists, "Details" opens the dialog, and Esc closes it and restores scroll.
- **`contact.spec.js`:**
  - Use `page.route()` to intercept the client-side POST to `**/send-email`, so no real email is sent.
  - Mocking success shows the thanks message. Mocking failure shows the error.
  - Submitting the form empty is blocked by the browser's validation.
- **`redirects.spec.js`:**
  - `/about` lands on `/#about`, and the same holds for skills, projects and contact.
  - `/services` lands on `/`.

## 5. CI workflow (`.github/workflows/ci.yml`)
Name the workflow `CI`. Run it on `pull_request` and on `push` to `main`. Each job uses `ubuntu-latest` and starts with `actions/checkout@v4`, then `actions/setup-node@v4` with Node 22 and `cache: npm`, then `npm ci`. Add `concurrency: { group: ${{ github.workflow }}-${{ github.ref }}, cancel-in-progress: true }`, so a new push cancels the CI run still in progress on the same branch.

`.github/workflows/` already holds two Claude workflows from `main`:
- `claude-code-review.yml` runs an automated code review on every PR.
- `claude.yml` answers `@claude` mentions and has `actions: read`, so it can read CI results.

Leave both unchanged. `ci.yml` runs alongside them. Its concurrency group includes `github.workflow`, so it never cancels a review run.

- **Job `check`:**
  1. `npm run lint`
  2. `npm run test:coverage -- --ci`. This fails the job when coverage is below the threshold, which catches new code merged without tests.
  3. `npm run build`

  The build needs the live backend. If the backend is down, the build still passes and shows fallback text, so this job never fails because of the backend.
- **Job `e2e`** (`needs: check`):
  1. Checkout, setup-node and `npm ci`, as in `check`.
  2. `npx playwright install --with-deps chromium`
  3. `npm run build`
  4. `npm run test:e2e`
  5. On failure, upload `playwright-report/` as an artifact with `actions/upload-artifact@v4`.
- **Playwright config changes for CI:**
  - Set `webServer.command` to `process.env.CI ? "npm run start" : "npm run dev"`, so CI tests the production build.
  - Set `retries: process.env.CI ? 2 : 0`, because the tests use the live backend.
  - Set `forbidOnly: !!process.env.CI`.
- **Required check:** in GitHub, go to Settings → Branches and make `check` a required status check on `main`. That's a manual step in the GitHub settings, not code. Keep `e2e` non-required at first, because the live backend could make it flaky. Make it required once it has proven stable. Also keep the `claude-review` check from `claude-code-review.yml` non-required. It depends on the `CLAUDE_CODE_OAUTH_TOKEN` secret, and its result isn't a pass/fail gate.

## 6. Docs
- **CLAUDE.md is updated in the working tree, but not committed.** `main` still says "There are no tests". The update lists the test commands and testing rules, and says CI runs them. Commit it as part of this change. Once the suite works, delete the line "The test suite is being added per `plan.md`…".
- **README:** add a short "Testing" section that lists `npm test` and `npm run test:e2e`, and add a CI status badge.
- **When done:** move this file to `docs/plans/archive/2026-12-13-test-suite.md`.

## Verification
- `npm test`: all unit and component tests pass.
- `npm run test:coverage`: passes the coverage threshold. As a sanity check, temporarily add an untested function in `src/lib` and confirm the run fails, then remove it.
- `npm run test:e2e`: Playwright starts the dev server and all specs pass in Chromium.
- Push the branch and open a PR. Both CI jobs should pass, and the `check` job should show up as a status check.
- `npm run lint` and `npm run build` still pass, which confirms the test files don't break the Next build or lint.
