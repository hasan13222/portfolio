export const LIVE_API = "https://portfolio-project-server.vercel.app/api";
export const LOCAL_API = "http://localhost:5000/api";

// Which backend the site talks to:
// - NEXT_PUBLIC_API_URL: any full base URL (wins when set), e.g. a preview deployment.
// - NEXT_PUBLIC_API_TARGET=local: the backend on this machine (`npm run dev` in portfolio_server).
// - otherwise: the live backend. Production builds never need to set anything.
// `npm run dev:local` sets the target for you. NEXT_PUBLIC_ values are baked in when Next builds
// or starts, so restart the dev server after changing them.
export function resolveApiBase({ url, target } = {}) {
  const custom = url?.trim();
  if (custom) return custom.replace(/\/+$/, "");
  return target?.trim().toLowerCase() === "local" ? LOCAL_API : LIVE_API;
}

// Written out in full: Next only inlines NEXT_PUBLIC_ variables it can see by name.
export const API_BASE = resolveApiBase({
  url: process.env.NEXT_PUBLIC_API_URL,
  target: process.env.NEXT_PUBLIC_API_TARGET,
});

// Fetches `${API_BASE}/${path}` and returns the response's `data` field.
// Returns null on any failure so a backend outage never breaks the build or a page.
export async function getData(path, revalidate = 600) {
  try {
    const res = await fetch(`${API_BASE}/${path}`, { next: { revalidate } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json?.data ?? null;
  } catch (err) {
    console.error(`[api] ${path} failed:`, err.message);
    return null;
  }
}
