# Proposal

## Why

The portfolio has no automated tests. The only checks are `npm run build` and `npm run lint`, so regressions in data handling (null backend responses), interactive components (dialog, mobile menu, theme toggle, contact form) and redirects reach production unnoticed. CLAUDE.md already requires tests and a coverage threshold for every change, but there is no suite or CI to enforce that yet.

## What Changes

- Add a fast, offline unit and component test suite (Jest + React Testing Library) covering `src/lib`, every component in `src/components`, and `src/app/page.js`. The backend and the send-email endpoint are always mocked.
- Add a coverage threshold that fails the run when coverage drops, so untested code cannot be merged.
- Add a small end-to-end suite (Playwright, Chromium) that checks page structure, navigation, theme persistence, the mobile menu, the project dialog, the contact form (with the send-email POST intercepted) and the legacy-route redirects, against the live content backend.
- Add `test`, `test:watch`, `test:coverage` and `test:e2e` npm scripts, plus Jest/Playwright config, an ESLint override for test globals and `.gitignore` entries for test output.
- Add a GitHub Actions workflow that runs lint, unit tests with coverage and the build on every PR and on every push to `main`, followed by the E2E suite against the production build.
- Docs: add a Testing section and a CI badge to the README, remove the "being added per `plan.md`" note from CLAUDE.md, and archive `plan.md` to `docs/plans/archive/`.
- No change to the site's runtime behavior or content.

## Capabilities

### New Capabilities
- `automated-testing`: how the project's test suites behave: offline, deterministic unit/component tests with mocked network; a coverage gate; and E2E tests that never send real email and assert structure rather than content.
- `ci-pipeline`: when continuous integration runs, which checks it runs and in what order, what makes it fail, and what it keeps when E2E fails.

### Modified Capabilities
<!-- None: no existing specs in openspec/specs/. -->

## Impact

- **New files:** `jest.config.js`, `jest.setup.js`, `playwright.config.js`, `__tests__/fixtures.js`, `__tests__/**/*.test.{js,jsx}` (one top-level folder mirroring `src/`), `e2e/*.spec.js`, `.github/workflows/ci.yml`.
- **Modified files:** `package.json` (scripts, devDependencies), `package-lock.json`, `.eslintrc.json`, `.gitignore`, `next.config.js` (`eslint.dirs`), `jsconfig.json` (`@tests/*` alias), `README.md`, `CLAUDE.md` (the testing rules already in the working tree, still uncommitted, ship with this change); `plan.md` moves to `docs/plans/archive/2026-12-13-test-suite.md`.
- **Dependencies (dev only):** `jest`, `jest-environment-jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@playwright/test`, plus the Playwright Chromium browser.
- **Existing workflows:** `.github/workflows/claude.yml` (`@claude` mentions) and `claude-code-review.yml` (automated review on every PR) arrived from `main`. They stay unchanged, and `ci.yml` runs alongside them. `claude.yml` already has `actions: read`, so `@claude` can read the new CI results.
- **External systems:** E2E and `next build` read the live content backend. The send-email backend is never called by any test.
- **Manual follow-up:** make `check` a required status check on `main` in the GitHub branch settings. `e2e` and `claude-review` stay non-required.
