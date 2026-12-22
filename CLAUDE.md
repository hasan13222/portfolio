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
- Tests mock `getData` and `fetch`. Never call the real backend or its contact endpoint from Jest. E2E tests intercept the contact POST (`**/api/contact`) with `page.route()`.
- jsdom has no `<dialog>` or `matchMedia` support, so `jest.setup.js` stubs `showModal`/`close` and `matchMedia`. It has no canvas either, so `getContext` is stubbed to return `null` (no WebGL). Jest runs with `TZ=UTC`. Shared test data lives in `__tests__/fixtures.js`.
- `jest.config.js` turns off next/jest's React Server Components transform. Without that, server components that export `generateMetadata`, such as `page.js`, fail to compile under jsdom.

The build fetches from the backend API to prerender the page, so it needs network access. If the backend is down, the build still succeeds and the affected sections show a fallback message.

## Stack

Next.js 13.4 App Router, React 18, plain JavaScript (no TypeScript), Tailwind CSS v3 and `next-themes`. `@/*` resolves to `src/*` (see `jsconfig.json`).

## Architecture

**The site is one page.** `src/app/page.js` is an async server component. It fetches everything in parallel with `getData()` and renders the section components in `src/components/sections/` (Hero, About, Skills, Projects, Contact). Each section is an anchor (`#about` and so on) that `Navbar` links to. The old routes (`/about`, `/skills`, `/projects`, `/contact`, `/services`) exist only as permanent redirects in `next.config.js`.

**Content comes from an external API.** Projects, skills, about details, education and experience live in a separate backend at `https://portfolio-project-server.vercel.app/api/...`, so change content there, not in this repo. `API_BASE` in `src/lib/api.js` is `NEXT_PUBLIC_API_URL`: set it in `.env` locally (git-ignored; see `.env.example`, switch between the local and live lines and restart the dev server), in the host's environment settings for deploys, and in `.github/workflows/ci.yml` for CI. Jest sets a fake `https://api.test/api` in `jest.setup.js`. The backend's CORS only allows the local site on port 3000. Always fetch through `getData(path, revalidate)` in `src/lib/api.js`:
- It returns the response's `data` field.
- On any failure it returns `null` instead of throwing, so every section must handle `null`. Use `LoadError` from `src/components/Section.jsx`.
- The page refreshes every 600 seconds (ISR).

The contact form (`src/components/sections/ContactForm.jsx`) POSTs `{ name, email, message, website }` to the same backend, `${API_BASE}/contact`. The server saves the message, emails the owner and auto-replies to the visitor. `website` is a hidden honeypot (off screen, `aria-hidden`, `tabIndex={-1}`): the server silently drops messages that fill it. The server rate-limits to 5 messages per IP per hour; a 429 shows the form's normal error.

The chat bubble (`src/components/ChatWidget.jsx`, mounted once in `layout.js`) POSTs `{ messages: [{ role, content }] }` (the last 20 turns, ≤1000 chars each) to `${API_BASE}/chat` and shows `data.reply`. The backend answers with a model that calls read-only tools over the same data (see the server's CLAUDE.md). The widget keeps no state between visits. Replies are plain text: `Linkified` turns URLs into links and never injects HTML. A 429 (20 per IP per hour) shows a "too many questions" line; any other failure shows a friendly error that points to the contact form. Escape closes the panel from anywhere, and focus goes back to the bubble. Once there is something to clear, a "Clear chat" button in the header starts a new session: it empties the messages, input and error, aborts any request in flight, and ignores that request's late reply. Jest mocks `fetch`; E2E intercepts `**/api/chat` with `page.route()`, so tests never call the model.

**Server vs. client components:** everything is a server component except `Providers` (the `next-themes` wrapper), `Navbar`, `ThemeToggle` (choosing the theme the device already uses resets it to `system`), `ProjectCard` (the project details are a native `<dialog>`), `ProjectGrid` (filters projects by skill, and shows phones four cards before a "Show more" button), `CardStack` (pins the project cards into a sticky stack as you scroll; maths in `src/lib/stack.js`, off under reduced motion; in a short viewport it pins higher so each card's bottom stays in view), `SkillChip` (lifts and tilts toward the mouse), `Typewriter` (types and deletes the roles in `rolePhrases` from `src/lib/site.js`), `SkillIcon`, `ContactForm`, `ChatWidget` (the floating chat panel, `z-40`) and `ChatOrb` (its launcher: a stationary glass sphere with luminous sheets, a tilted ring, a green core and hairline orbits flowing inside, drawn on a small canvas by one WebGL fragment shader in `src/lib/orbShader.js`; its outline never moves, scales or morphs; a white chat bubble icon sits on it, and an "Ask about Jamil" `Tooltip` shows beside it on hover and focus while the panel is closed; it brightens and quickens on hover, focus and while a reply is pending, and its insides lean toward a nearby mouse (maths in `src/lib/orb.js`); it draws at 30fps, stops for LoopPause, rests on one still frame under reduced motion, and falls back to a CSS sphere without WebGL). `Providers` also mounts the page-wide motion leaves, which render nothing themselves: `PointerLight`, `ClayDimples`, `ClayCursor` (the custom cursor, which moves into the open `<dialog>`), `LoopPause` (pauses `[data-loop]` animations off screen) and `RevealObserver` (scroll reveal). A skill chip filters the grid by sending a `projects:filter` window event (`FILTER_EVENT` in `src/lib/skills.js`); it is a link only when some project lists that skill in its `stack`. Keep interactivity in those small leaf components, not in `page.js`.

**Shared config:** nav links, social links and the CV path are in `src/lib/site.js`. Date formatting and the age calculation are in `src/lib/format.js`, which uses `Intl`, not moment.

**Styling:** the "Sage" soft UI (neumorphism). Use Tailwind utility classes only. There are no per-component CSS files; `globals.css` holds the Tailwind directives and the design tokens.
- **Tokens** are CSS variables in `globals.css` (`:root` for light, `.dark` for its twin), exposed in `tailwind.config.js` as colours (`surface`, `ink`, `muted`, `hint`, `accent`, `accent-hover`, `accent-ink`, `success`, `danger`), shadows (`shadow-raised-lg`, `shadow-raised`, `shadow-pressed` and `shadow-pressed-deep` for clay controls on hover and click, `shadow-inset`, `shadow-field`, `shadow-raised-accent`, `shadow-pressed-accent`) and radii (`rounded-bar`, `rounded-card`, `rounded-tile`, `rounded-well`). Change a value there to restyle the whole site.
- **Dark mode** uses the `class` strategy. The tokens switch under `.dark`, so use the token classes instead of `dark:` variants.
- **One material:** the page and every element use `bg-surface`. Depth comes only from the raised and inset shadows; don't add borders. Use `accent-ink` for accent-coloured text, because `accent` alone fails AA as small text.
- **Shared class recipes** (`raisedPill`, `accentPill`, `raisedCircle`, `card`, `insetTile`, and `liftChip` for skill chips) are in `src/lib/ui.js`.
- **Motion hooks:** add `data-reveal` (with `""`, `"item"` or `"chip"`) and a `revealIndex(i)` style from `src/lib/reveal.js` to make an element rise in as it scrolls into view. The element is hidden only under `html.reveal-ready`, which an inline script in `layout.js` sets before paint. Mark any decorative infinite animation with `data-loop` so `LoopPause` pauses it off screen. The motion system is documented in the Motion section of `.impeccable/design-full.md`.
- **Fonts:** Inter for body text (`--font-sans`) and Space Grotesk 700 for headings (`--font-display`, applied to h1–h4 in `globals.css`), both loaded through `next/font`.

**Images:** `next/image` with remote URLs only works for hosts listed in `images.domains` in `next.config.js`. When the backend serves images from a new host, add it there. An unlisted host causes a runtime error when the image renders, not a build failure. Skill icons are local files at `/techs/${title.toLowerCase()}.png`. A new skill in the backend needs a matching PNG in `public/techs/`; without one, `SkillIcon` falls back to an initials badge.

**Environment:** set `NEXT_PUBLIC_SITE_URL` to the production domain in deployment. It becomes `metadataBase`, which turns relative Open Graph image paths into full URLs.

## Plans

Implementation plans live in `plan.md` at the repo root while they are in progress. Never move, rename, archive or delete `plan.md` on your own, even when the plan is fully implemented or merged. Archive it only when the user explicitly says so in the current conversation. When the work looks done, you may ask once whether to archive it. To archive, move it to `docs/plans/archive/YYYY-MM-DD-<slug>.md`, using today's date.

## Git workflow

- **Never commit or push automatically.** Before any `git commit`, `git push` or `gh pr create`, stop, show what will be committed or pushed, and ask the user for explicit consent. Approval for one commit or push does not carry over to the next.
- **Never merge.** Do not run `git merge`, `gh pr merge`, or any API/MCP call that merges a branch or pull request. The user merges themselves. When work is ready, say so and leave the merge to them.
- A global PreToolUse hook (`~/.claude/hooks/block-merge.sh`) enforces the no-merge rule, and the user-level `~/.claude/settings.json` requires a permission prompt for `git commit`, `git push` and `gh pr create`.
