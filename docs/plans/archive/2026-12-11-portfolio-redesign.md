# Plan: Portfolio redesign (Tailwind, single page, light/dark)

> **Archived 2026-12-11.** The plan is complete; this is a historical record. Open items (manual browser check, follow-ups) are listed below.

**Status:** Phases 1–5 are implemented on branch `update-design`, and the fixes from the review are applied but not yet committed. The manual browser check is still open (see Verification).

## Context

The site was a Next.js 13.4 App Router app with:
- a fixed sidebar
- separate routes: `/about`, `/skills`, `/projects`, `/contact`
- about 530 lines of plain CSS across 7 files, plus inline styles

The goal was a complete redesign.

| Decision | Choice |
|---|---|
| Styling | Tailwind CSS v3 (v3 is the safe match for Next 13.4) |
| Layout | Single scrolling page with a sticky top nav |
| Look | Minimal, with a light/dark toggle |
| Structural fixes in scope | Render the home page on the server, add error handling to API fetches, remove dead code |
| Out of scope | Upgrading Next.js (13.4 → 15) |

Content still comes from the backend at `https://portfolio-project-server.vercel.app/api/...`. Its response shapes are unchanged, and the backend needed no changes.

## Phases

### Phase 1: Foundation (commit `83959dd`)
- Install `tailwindcss@3`, `postcss`, `autoprefixer` and `next-themes`.
- Create `tailwind.config.js` with `darkMode: 'class'`. The `accent` colour palette is an alias for indigo, and the `sans` font uses `var(--font-sans)`.
- Create `postcss.config.js`.
- Create `src/lib/api.js` with `getData(path, revalidate = 600)`:
  - Holds the backend base URL in one place.
  - Checks `res.ok` and returns `json.data`.
  - On any failure, logs the error and returns `null`.
- Create `src/lib/format.js`:
  - `formatDate()` and `age()`, built on `Intl`. They replace `moment`.
  - `age()` fixes the old bug where "Age" displayed the birth date.

### Phase 2: Layout shell (commit `3f390d1`)
- `src/app/layout.js` renders `Providers`, then `Navbar`, then `<main>`, then `Footer`.
  - The Inter font is loaded with `next/font`.
  - `<html>` has `suppressHydrationWarning`.
- New components:
  - `Providers.jsx`: client wrapper around the `next-themes` `ThemeProvider`, with `defaultTheme="system"`.
  - `Navbar.jsx`: sticky nav with anchor links and a mobile menu.
  - `ThemeToggle.jsx`: light/dark switch.
  - `Footer.jsx`
  - `Section.jsx`: shared section wrapper, plus `LoadError`.
- Nav links, social links and the CV path live in `src/lib/site.js`.
- `globals.css` now holds only the Tailwind directives and `scroll-behavior: smooth`.

### Phase 3: Single-page sections (commit `f81dd22`)
- `src/app/page.js` is an async server component.
  - It calls `getData()` for six endpoints in parallel: `dashboard/summary`, `about/personal-details`, `education`, `experience`, `skills`, `projects`.
  - It refreshes every 10 minutes (ISR, 600 seconds).
- Sections in `src/components/sections/`:
  - `Hero`
  - `About`: info grid plus experience/education timeline
  - `Skills`
  - `Projects`, with `ProjectCard`: client component; details open in a native `<dialog>`
  - `Contact`, with `ContactForm`: client component; inline success/error messages and a `type="email"` field
- `next.config.js` permanently redirects `/about`, `/skills`, `/projects` and `/contact` to their anchors on the home page, and `/services` to `/`.
- The particle background is dropped.

### Phase 4: Dead code and dependencies (commit `cfb5b0b`)
- **Deleted pages and styles:** the old routes and their CSS, plus `src/app/page.css`.
- **Deleted components:** `Header`, `TopBar`, `HeaderTopBar`, `ParticleBg`, `Skill`, `Project`.
- **Deleted data and assets:** `src/constants/` and `src/assets/`.
- **Deleted public files:**
  - `public/next.svg` and `public/vercel.svg`
  - stray icons in `public/techs/` (`dfdf.png`, `fdf.png`, `cover.png`, `cover1.png`)
- **CV:** kept `public/jamil_full_stack_dev.pdf`, as the owner chose. Deleted `public/cv.pdf`, `public/jamil_hasan_resume.pdf` and `src/assets/cv.pdf`.
- **Uninstalled:** `particles-bg`, `moment`, `react-responsive-modal`.
- **Docs:** rewrote `CLAUDE.md` for the new structure.

### Phase 5: Polish (commit `d635200`)
- `generateMetadata()` in `page.js` builds the page title and Open Graph title, description and image from `dashboard/summary`. Next's fetch cache deduplicates this request, so it costs no extra call.
- Accessibility work was done while building Phases 2–3:
  - `aria-label` on icon-only controls
  - one `h1`, with each section using `h2`
  - descriptive `alt` text on images
  - `aria-expanded` on the mobile menu button
  - `role="status"` for the contact form's messages

## Differences from the original plan
- **Added files:** `Providers.jsx`, `Footer.jsx` and `src/lib/site.js`. They weren't in the plan, but they keep the client-only code and shared constants in one place each.
- **Metadata:** the plan put it in `layout.js`. It went into `generateMetadata()` in `page.js` instead, because the title and image come from the API.
- **Responsive check:** the visual check at 375, 768 and 1280px has not been done, because no browser was available.
- **About section:** the Birthday row and the profile photo were dropped. The computed Age row replaces Birthday, and the photo already appears in the Hero.

## Review fixes (after the plan-reviewer run; not yet committed)
1. **Timelines:** each one now shows its own `LoadError` when its request fails. Before, a single failed request left that timeline silently blank, because the error only showed when all three About requests failed (`About.jsx`).
2. **Skill icons:** the new client component `SkillIcon.jsx` falls back to an initials badge when `/techs/<title>.png` doesn't exist.
3. **Non-list API data:** Skills, Projects and the About timelines check `Array.isArray`, so a response that isn't a list shows `LoadError` instead of crashing the page.
4. **`metadataBase`:** set in `layout.js` from `NEXT_PUBLIC_SITE_URL`, falling back to `VERCEL_URL` and then localhost. This removes the build warning.
5. **Contact form:** the request now times out after 15 seconds (`AbortController`), so the button can't stay on "Sending…" forever.
6. **Project dialog:** the page behind it no longer scrolls while it's open. Scrolling is unlocked through the dialog's `onClose`, so closing with Esc works too.

## Verification

| Check | Result |
|---|---|
| `npm run lint` | Passes |
| `npm run build` with the backend reachable | Passes, with no API errors |
| Build with the base URL pointed at a bad host | Passes; About, Skills and Projects show "Couldn't load…" (URL reverted afterwards) |
| Server HTML (production server) | Contains the profile name as the `h1`, all 7 projects, computed age (29), title and `og:image` |
| Anchors | `#about`, `#skills`, `#projects` and `#contact` present, with a `scroll-mt` offset for the sticky nav |
| CV download | `/jamil_full_stack_dev.pdf` returns 200 |
| Redirects | `/about` → `/#about`, `/skills` → `/#skills`, `/projects` → `/#projects`, `/contact` → `/#contact`, `/services` → `/` (all 308) |
| **Manual browser check** | **Open:** run `npm run dev` and check the visual design at 375, 768 and 1280px, the mobile menu, the theme toggle (persists across reloads with no flash of the wrong theme), the project dialog including Esc, and the contact form's success and error states |

## Follow-ups (not done)
- `public/images/` holds the old screenshots and profile photo, which nothing references any more. Delete them if they're not needed.
- `npm audit` warnings, mostly from Next 13.4. They should be handled as part of a separate Next.js upgrade.
