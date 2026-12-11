# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev     # dev server on http://localhost:3000
npm run build   # production build — run this to verify changes (no test suite exists)
npm run lint    # next lint (extends next/core-web-vitals)
```

There are no tests. Verify changes with `npm run build` and `npm run lint`. The build fetches from the backend API to prerender the page, so it needs network access. If the backend is down, the build still succeeds and the affected sections show a fallback message.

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
