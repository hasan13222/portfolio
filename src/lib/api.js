// Backend base URL, from NEXT_PUBLIC_API_URL (.env locally, the host's env settings when deployed).
export const API_BASE = process.env.NEXT_PUBLIC_API_URL

// Fetches `${API_BASE}/${path}` and returns the response's `data` field.
// Returns null on any failure so a backend outage never breaks the build or a page.
export async function getData(path, revalidate = 600) {
  try {
    const res = await fetch(`${API_BASE}/${path}`, { next: { revalidate } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    return json?.data ?? null
  } catch (err) {
    console.error(`[api] ${path} failed:`, err.message)
    return null
  }
}
