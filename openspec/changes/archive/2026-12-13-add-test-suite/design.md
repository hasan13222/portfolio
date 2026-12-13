# Design

## Context

See proposal.md (Why). The current state that shapes the approach:

- Next.js 13.4 App Router, plain JavaScript, `@/*` → `src/*`. No test tooling of any kind is installed.
- `src/app/page.js` is an async server component that calls `getData()` six times in parallel. All of its child sections are synchronous, so `await Home()` returns a plain React tree that React Testing Library can render in jsdom.
- `getData()` (`src/lib/api.js`) wraps `fetch`, returns `json.data`, and returns `null` on any failure. Every section handles `null` with `LoadError`.
- The client components touch browser APIs that jsdom lacks or handles differently: `<dialog>.showModal/close` (ProjectCard), `matchMedia` (next-themes inside `Providers`), `AbortController` with a 15s timeout (ContactForm), and `next/image` `onError` (SkillIcon).
- `Footer` reads `new Date().getFullYear()`, and `age()` reads the current date, so both need a frozen clock in tests.
- Server-side fetches during `next build` / `next start` can't be intercepted from Playwright. Only browser-side requests, i.e. the contact form POST, can be routed.
- `docs/plans/archive/` already exists, and holds the archived redesign plan.
- `.github/workflows/` already holds `claude-code-review.yml`, which runs on every `pull_request`, and `claude.yml`, which runs on `@claude` mentions. Both came from `main` and stay unchanged.
- The testing rules in `CLAUDE.md` exist only as an uncommitted working-tree edit. `main` still says there are no tests.

## Goals / Non-Goals

**Goals:**
- Jest runs in a few seconds, with no network and no flakiness.
- Reach the coverage threshold on all of `src/` except `layout.js`, honestly: no tests rigged to pass.
- E2E covers the flows that only a real browser can show (native dialog, form validation, redirects, theme persistence).

**Non-Goals:**
- Visual regression or screenshot testing.
- Cross-browser E2E (Firefox/WebKit) or mobile device emulation beyond a 375px viewport.
- Mocking the content backend in E2E (for example, with a fixture server). E2E reads live data.
- Testing `src/app/layout.js` (only `next/font`, metadata and `Providers` wiring).
- Changing any production code, unless a test exposes a real bug. That fix would go in with its reproducing test.

## Decisions

**Jest via `next/jest` instead of Vitest.**
`next/jest` reuses Next's SWC transform, handles CSS/image imports and `next/image`, and loads `.env`, so it needs no Babel config. Vitest would mean hand-configuring JSX, the alias and `next/image` behavior for Next 13.4. Jest is also what CLAUDE.md and the coverage rules already refer to.

**React Testing Library + `user-event` for components.**
It queries by role and label, matching how users and E2E address the page. `user-event` is used everywhere except the ContactForm timeout test: there, `user-event` is created with `advanceTimers: jest.advanceTimersByTime` so it works under fake timers.

**Tests live in one top-level `__tests__/` folder that mirrors `src/`.**
For example, `__tests__/components/sections/Hero.test.jsx` tests `src/components/sections/Hero.jsx`. This keeps `src/` to app code only; the user chose it over co-located `__tests__/` folders. Consequences:
- `testMatch` is `<rootDir>/__tests__/**/*.test.{js,jsx}`. Jest would otherwise run every file in a `__tests__/` folder, including helpers, as a suite.
- `collectCoverageFrom` is just `src/**/*.{js,jsx}` minus `layout.js`, because no test files live under `src/`.
- `next lint` only checks `src/`, `app/`, `pages/` and similar folders by default, so `next.config.js` sets `eslint.dirs: ['src', '__tests__', 'e2e']`. That keeps the tests linted, and covers the E2E specs too.
- Tests import app code with `@/…` and helpers with `@tests/…`. The `@tests/*` alias is mapped in `jest.config.js` and `jsconfig.json`.

**Shared fixtures in `__tests__/fixtures.js`.**
One small object per backend resource (summary, personal, education, experience, skills, projects), shaped like the real API `data` payloads, plus an `apiData` map keyed by request path.

**Mock at the module boundary.**
- `page.test.jsx` mocks `@/lib/api` (`jest.mock`) and uses `getData.mockImplementation(path => fixtures[path])`. That way it can check that all six paths are requested, and the all-`null` case is just `mockResolvedValue(null)`.
- `api.test.js` mocks `global.fetch` directly, because that module *is* the boundary.
- `ContactForm.test.jsx` mocks `global.fetch`. For the timeout case, the mock returns a promise that rejects with an `AbortError` when `options.signal` fires. A mock that ignores the signal would never settle, and the test would hang instead of exercising the abort path.

**jsdom gaps are stubbed once, in `jest.setup.js`.**
- `HTMLDialogElement.prototype.showModal` sets `open = true`. `close` sets `open = false` and dispatches `close`, so ProjectCard's `onClose` scroll unlock runs just as in a browser.
- `window.matchMedia` gets a minimal stub (`matches: false`, no-op listeners), because next-themes calls it when `Providers` mounts. It is needed for the Navbar-in-Providers test and for a direct `Providers` render test, which keeps `Providers.jsx` covered.

**Determinism.**
`process.env.TZ = "UTC"` goes at the top of `jest.config.js`, so it is set before workers start. `age()` and `Footer` tests freeze time with `jest.useFakeTimers().setSystemTime(...)` and restore real timers in `afterEach`.

**`next/image` assertions.**
Under `next/jest`, `next/image` renders an `<img>` whose `src` may be rewritten to the `/_next/image?url=…` loader URL. SkillIcon tests decode the `src` attribute (`decodeURIComponent`) before checking that it contains `/techs/react.png`. They then fire `error` on that `<img>` to drive the initials fallback.

**Coverage threshold starts at 80/80/80/70, then ratchets up.**
The starting values come from plan.md. Once the full suite passes, raise each metric to just under its actual value, so the bar only goes up. The threshold is never lowered to make CI pass.

**Playwright, Chromium only, structure-only assertions.**
- Specs use roles, `#anchors` and `aria-*` attributes, never project names or profile text.
- `projects.spec.js` skips the dialog step when there are zero cards.
- `contact.spec.js` routes `**/send-email` with `page.route()` before any submit, and asserts that empty submission triggers no request, by failing the test if the route handler is hit.

**Dev server locally, production server in CI.**
`webServer.command` is `process.env.CI ? "npm run start" : "npm run dev"`, with `reuseExistingServer: !process.env.CI`. CI tests what ships, and local runs need no build. CI sets `retries: 2` (the live backend can be slow) and `forbidOnly: true`.

**`ci.yml` sits next to the existing Claude workflows, kept separate.**
The CI checks are not added to `claude-code-review.yml`. That workflow is an AI review, it needs a secret, and it isn't a deterministic gate. Keeping CI in its own `CI` workflow lets `check` be the one required status check, and leaves `claude-review` advisory. The concurrency group is `${{ github.workflow }}-${{ github.ref }}`: a ref-only key would let a CI push cancel an in-progress review run on the same branch, or the other way round.

**CI layout: two jobs, `check` then `e2e`.**
`check` is fast and deterministic (lint → `test:coverage -- --ci` → build) and becomes the required status check. `e2e` uses `needs: check`, installs Chromium with `--with-deps`, builds, runs Playwright, and uploads `playwright-report/` on failure. It stays non-required until it proves stable against the live backend. The workflow uses Node 22 (matches local `v22`), `actions/setup-node@v4` with `cache: npm`, and a `concurrency` group keyed on workflow and ref with `cancel-in-progress: true`.

**ESLint:** add an `overrides` entry with `env: { jest: true }` for `**/*.test.{js,jsx}`. Playwright specs import `test`/`expect` explicitly and need no globals.

## Decisions made during implementation

- **RSC transform off in Jest.** `next/jest` (13.4) chooses the React Server Components layer from the test environment. Under jsdom it compiles `src/app/page.js` as a client module and rejects its `generateMetadata` export. `jest.config.js` wraps the resolved config and sets `hasServerComponents: false` on the SWC transformer. Client/server boundaries don't matter in unit tests.
- **Test layout moved after review.** The tests were first written next to the code. The user then chose a single top-level `__tests__/` folder (see the decision above). Moving the files needed no import changes, because every test imports through aliases.
- **ContactForm reads its fields with `FormData`.** This is the one production change, approved by the user. jsdom doesn't support getting form controls as properties of the form, so `form.email.value` threw in Jest. `Object.fromEntries(new FormData(form))` sends the same JSON body. The contact E2E spec asserts the exact body in Chromium.
- **Longer local E2E timeout.** It is 90s locally and 30s in CI, because the dev server's first compile of `/` can take more than 30s.
- **Coverage ratchet.** Coverage was 100% on every metric when the suite landed, so the threshold went from 80/80/80/70 to 95/95/95, with branches at 90.

## Risks / Trade-offs

- [The live backend is slow or down during E2E, causing failures] → Structure-only assertions, 2 CI retries, the zero-projects skip, and `e2e` kept non-required at first.
- [`next/jest` behavior for `next/image` differs between Next minor versions] → Assert on the decoded `src` substring, not the exact URL. If it breaks, mock `next/image` as a plain `<img>` in that one test file.
- [The 80% threshold is unreachable on the first pass, tempting someone to lower it] → Explicitly forbidden by spec and CLAUDE.md. Write the missing tests instead. Ratchet up only after the suite lands.
- [Fake timers interact badly with `user-event` and promises in the timeout test] → Use `userEvent.setup({ advanceTimers: jest.advanceTimersByTime })`, wrap the timer advance in `act`, and await the error message with `findByText`.
- [`npm run build` in CI makes real backend calls on every PR] → Acceptable: `getData` never throws, so the build passes with fallbacks, and the backend is the owner's own.
- [Playwright browsers add CI time] → Install Chromium only. `e2e` runs only after `check` passes.

## Migration Plan

Additive, dev-only change, so there is no runtime migration. Rollback means reverting the commit. After merge, do the manual step: in GitHub, open Settings → Branches and add `check` as a required status check on `main`.
