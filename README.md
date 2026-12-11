# Portfolio

The personal portfolio site of Jamil, a full stack web developer. It's a single scrolling page with Hero, About, Skills, Projects and Contact sections, a light/dark theme, and content loaded from a separate backend API.

## Features

- **Single page:** a sticky top nav links to each section. The old URLs (`/about`, `/skills`, `/projects`, `/contact`) redirect to the matching section.
- **Content from an API:** profile details, education, experience, skills and projects come from a backend API, so you can update them without redeploying the site.
- **Pages are built on the server** and refreshed every 10 minutes (incremental static regeneration), so content is in the first HTML response.
- **Survives a backend outage:** if the API is unreachable, the site still builds and each affected section shows a fallback message.
- **Light and dark themes:** the theme follows the system setting by default, and the toggle choice persists across reloads.
- **Project details** open in a native `<dialog>` with live and source links and a feature list.
- **Contact form** that sends messages through an email API, with inline success and error messages.
- **Link previews:** the page title and Open Graph tags are generated from the profile data.

## Tech stack

- [Next.js 13](https://nextjs.org/) (App Router) and React 18, in JavaScript
- [Tailwind CSS 3](https://tailwindcss.com/)
- [next-themes](https://github.com/pacocoursey/next-themes) for theme switching
- [react-icons](https://react-icons.github.io/react-icons/)

## Getting started

Requires Node.js 16.8 or later; 18 or later is recommended.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds for production. It fetches from the API, so it needs network access. |
| `npm start` | Serves the production build |
| `npm run lint` | Runs ESLint (`next/core-web-vitals`) |

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Recommended in production | The site's public URL, such as `https://example.com`. Relative Open Graph image paths are resolved against it. If it isn't set, the site uses Vercel's production URL, or `http://localhost:3000` when running locally. |

Put local values in `.env.local`, which git ignores.

## Content and APIs

The site stores no content itself. It reads everything from these endpoints:

| Data | Endpoint |
|---|---|
| Hero summary | `GET https://portfolio-project-server.vercel.app/api/dashboard/summary` |
| About details | `GET .../api/about/personal-details` |
| Education / experience | `GET .../api/education`, `GET .../api/experience` |
| Skills | `GET .../api/skills` |
| Projects | `GET .../api/projects` |
| Contact form | `POST https://portfolio-server-indol-omega.vercel.app/send-email` |

Every read goes through `getData()` in `src/lib/api.js`. It returns `null` instead of throwing when a request fails.

When you add a skill in the backend, add an icon for it at `public/techs/<title in lowercase>.png`. If the icon is missing, the site shows an initials badge instead.

When the backend starts serving images from a new host, add that host to `images.domains` in `next.config.js`.

## Project structure

```
src/
  app/
    layout.js         # theme provider, navbar, footer, metadata
    page.js           # fetches all data and renders the sections
    globals.css       # Tailwind directives
  components/
    Navbar.jsx, ThemeToggle.jsx, Footer.jsx, Section.jsx, Providers.jsx
    sections/         # Hero, About, Skills, Projects, Contact (+ client components)
  lib/
    api.js            # API fetching with error handling
    format.js         # date formatting and age
    site.js           # nav links, social links, CV path
public/
  techs/              # skill icons
  jamil_full_stack_dev.pdf   # CV served by "Download CV"
```

## Customising

- **Accent colour:** change `accent` in `tailwind.config.js`. It's currently `indigo`.
- **Nav links, social links and the CV file:** edit `src/lib/site.js`.
- **Font:** change it in `src/app/layout.js`, which loads it with `next/font`.

## Deployment

The site is designed for [Vercel](https://vercel.com/):
1. Import the repository.
2. Set `NEXT_PUBLIC_SITE_URL` to your domain.
3. Deploy.

No other configuration is needed.
