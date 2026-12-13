# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev     # dev server on http://localhost:3000
npm run build   # production build
npm run lint    # next lint (extends next/core-web-vitals)
npm test          # Jest unit + component tests (fast, offline)
npm run test:e2e  # Playwright E2E (starts dev server, hits the live backend)
```

**Testing rules:**
- Before finishing a task that changes code, run `npm test` and `npm run lint`, and fix any failures.
- Before a commit or PR, also run `npm run build` and `npm run test:e2e`. CI (`.github/workflows/ci.yml`) runs lint, unit tests, build and E2E on every PR and push to `main`.
- When you add or change code in `src/`, add or update its tests in the same change, in the top-level `__tests__/` folder, which mirrors `src/` (a test for `src/components/sections/Hero.jsx` goes in `__tests__/components/sections/Hero.test.jsx`). Only `*.test.{js,jsx}` files run as tests. Import app code with `@/…` and test helpers with `@tests/…`. A feature or bug fix isn't done without tests. For a bug fix, first add a test that reproduces the bug.
- Jest enforces a coverage threshold (`coverageThreshold` in `jest.config.js`) and CI runs with `--coverage`, so untested code fails the build. Check locally with `npm run test:coverage`. Don't lower the threshold to make CI pass; write the missing tests.
- Tests mock `getData` and `fetch`. Never call the real backend or the send-email endpoint from Jest. E2E tests intercept the send-email POST with `page.route()`.
- jsdom has no `<dialog>` or `matchMedia` support, so `jest.setup.js` stubs `showModal`/`close` and `matchMedia`. Jest runs with `TZ=UTC`. Shared test data lives in `__tests__/fixtures.js`.
- `jest.config.js` turns off next/jest's React Server Components transform. Without that, server components that export `generateMetadata`, such as `page.js`, fail to compile under jsdom.

The build fetches from the backend API to prerender the page, so it needs network access. If the backend is down, the build still succeeds and the affected sections show a fallback message.

## Stack

Next.js 13.4 App Router, React 18, plain JavaScript (no TypeScript), Tailwind CSS v3 and `next-themes`. `@/*` resolves to `src/*` (see `jsconfig.json`).

## Architecture

**The site is one page.** `src/app/page.js` is an async server component. It fetches everything in parallel with `getData()` and renders the section components in `src/components/sections/` (Hero, About, Skills, Projects, Contact). Each section is an anchor (`#about` and so on) that `Navbar` links to. The old routes (`/about`, `/skills`, `/projects`, `/contact`, `/services`) exist only as permanent redirects in `next.config.js`.

**Content comes from an external API.** Projects, skills, about details, education and experience live in a separate backend at `https://portfolio-project-server.vercel.app/api/...`, so change content there, not in this repo. Always fetch through `getData(path, revalidate)` in `src/lib/api.js`:
- It returns the response's `data` field.
- On any failure it returns `null` instead of throwing, so every section must handle `null`. Use `LoadError` from `src/components/Section.jsx`.
- The page refreshes every 600 seconds (ISR).

The contact form (`src/components/sections/ContactForm.jsx`) POSTs to a different backend: `https://portfolio-server-indol-omega.vercel.app/send-email`.

**Server vs. client components:** everything is a server component except `Providers` (the `next-themes` wrapper), `Navbar`, `ThemeToggle`, `ProjectCard` (the project details are a native `<dialog>`), `SkillIcon` and `ContactForm`. Keep interactivity in those small leaf components, not in `page.js`.

**Shared config:** nav links, social links and the CV path are in `src/lib/site.js`. Date formatting and the age calculation are in `src/lib/format.js`, which uses `Intl`, not moment.

**Styling:** use Tailwind utility classes only. There are no per-component CSS files, and `globals.css` holds just the Tailwind directives.
- **Dark mode** uses the `class` strategy, so every colour needs a `dark:` variant.
- **Accent colour** is the `accent` palette, which is an alias for indigo in `tailwind.config.js`. Change it there to restyle the whole site.
- **Font:** Inter, loaded through `next/font` as `--font-sans`.

**Images:** `next/image` with remote URLs only works for hosts listed in `images.domains` in `next.config.js`. When the backend serves images from a new host, add it there. An unlisted host causes a runtime error when the image renders, not a build failure. Skill icons are local files at `/techs/${title.toLowerCase()}.png`. A new skill in the backend needs a matching PNG in `public/techs/`; without one, `SkillIcon` falls back to an initials badge.

**Environment:** set `NEXT_PUBLIC_SITE_URL` to the production domain in deployment. It becomes `metadataBase`, which turns relative Open Graph image paths into full URLs.

## Plans

Implementation plans live in `plan.md` at the repo root while they are in progress. Never move, rename, archive or delete `plan.md` on your own, even when the plan is fully implemented or merged. Archive it only when the user explicitly says so in the current conversation. When the work looks done, you may ask once whether to archive it. To archive, move it to `docs/plans/archive/YYYY-MM-DD-<slug>.md`, using today's date.
