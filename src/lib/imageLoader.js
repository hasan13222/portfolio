// next/image loader for Netlify builds only (next.config.js turns it on when NETLIFY is set).
// Netlify's Next.js runtime serves /_next/image through a function whose sharp binary fails to
// load, so every optimized image 500s there; Netlify's Image CDN serves them instead.
// Elsewhere Next's default loader and its own /_next/image optimizer are used.
export default function imageLoader({ src, width, quality }) {
  return `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&q=${quality || 75}`;
}
