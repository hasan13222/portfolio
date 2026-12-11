# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev     # dev server on http://localhost:3000
npm run build   # production build — run this to verify changes (no test suite exists)
npm run lint    # next lint (extends next/core-web-vitals)
```

There are no tests. Verify changes with `npm run build` and `npm run lint`.

## Stack

Next.js 13.4 App Router, React 18, plain JavaScript (no TypeScript). Styling is hand-written CSS, not Tailwind or CSS modules. `@/*` resolves to `src/*` (see `jsconfig.json`).

## Architecture

**Content comes from an external API.** Almost all page content is fetched at runtime from a separate backend, `https://portfolio-project-server.vercel.app/api/...`. It is not stored in this repo, so text changes to projects, skills, about details, education and experience are made in that backend, not here. Responses have the shape `{ data: ... }`.

Two fetching patterns are used, and they differ on purpose:
- **Server components with ISR** (`about`, `skills`, `projects`) use `async` page components with `fetch(url, { next: { revalidate } })`. Projects revalidate every 10 minutes; about and skills revalidate every 24 hours.
- **Client-side fetch** (`src/app/page.js`, the home page) is a `"use client"` page that fetches `/api/dashboard/summary` in `useEffect`. It is a client component because it lazy-loads `ParticleBg` with `next/dynamic` and `ssr: false`.

The contact form (`src/app/contact/page.js`) POSTs to a different backend: `https://portfolio-server-indol-omega.vercel.app/send-email`.

**Layout:** `src/app/layout.js` wraps every page in `HeaderTopBar`, a client component that holds the `showMenu` state for the mobile menu and passes it to `TopBar` (the toggle) and `Header` (the sidebar nav). To add a route to the nav, edit `src/components/Header.jsx`.

**Styling:** Each route imports its own CSS file. Several pages reuse `src/app/about/page.css` for shared layout classes (`.about`, `.page_title`), so check the effect on other pages before you change it.

**Images:** `next/image` with remote URLs only works for domains listed in `next.config.js` (`images.domains`). When the backend serves images from a new host, add that host there, or the build or render will fail.

## Legacy / unused code

- `src/constants/skill.js` and `src/constants/services.js` are static data from before the API was introduced. `services` is still used by the `/services` route, which is hidden from the nav (commented out in `Header.jsx`).
- `src/assets/index.js` maps static images in `public/images/`. The home page imports it, but none of the images are used, because the profile picture now comes from the API.
