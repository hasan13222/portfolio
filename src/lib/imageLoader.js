// next/image loader. Netlify's Next.js runtime serves /_next/image through a
// function whose sharp binary fails to load, so every optimized image 500s
// there. On Netlify, use Netlify's Image CDN instead; everywhere else (next dev,
// next start, Vercel) keep Next's own optimizer, which the default loader uses.
// NEXT_PUBLIC_IMAGE_CDN is set in next.config.js from Netlify's NETLIFY build variable.
export default function imageLoader({ src, width, quality }) {
  const params = `url=${encodeURIComponent(src)}&w=${width}&q=${quality || 75}`;
  const base = process.env.NEXT_PUBLIC_IMAGE_CDN === "netlify" ? "/.netlify/images" : "/_next/image";
  return `${base}?${params}`;
}
