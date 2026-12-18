// Netlify's /_next/image function fails there (its sharp binary can't load libvips), so Netlify
// builds send images through Netlify's Image CDN instead (src/lib/imageLoader.js). Everywhere else
// keeps Next's default loader: with any custom loader, Next 13 answers /_next/image with a 404.
const onNetlify = process.env.NETLIFY === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // next lint only checks src/ (and app/, pages/, …) by default; tests live outside src/.
  eslint: {
    dirs: ['src', '__tests__', 'e2e'],
  },
  images: {
    ...(onNetlify ? { loader: 'custom', loaderFile: './src/lib/imageLoader.js' } : {}),
    domains: ['admirable-douhua-9246c6.netlify.app', 'i.ibb.co.com', 'res.cloudinary.com'],
  },
  async redirects() {
    return [
      ...['about', 'skills', 'projects', 'contact'].map((section) => ({
        source: `/${section}`,
        destination: `/#${section}`,
        permanent: true,
      })),
      { source: '/services', destination: '/', permanent: true },
    ];
  },
};

module.exports = nextConfig;
