/** @type {import('next').NextConfig} */
const nextConfig = {
  // Tells src/lib/imageLoader.js to use Netlify's Image CDN when Netlify builds the site.
  env: {
    NEXT_PUBLIC_IMAGE_CDN: process.env.NETLIFY === 'true' ? 'netlify' : '',
  },
  // next lint only checks src/ (and app/, pages/, …) by default; tests live outside src/.
  eslint: {
    dirs: ['src', '__tests__', 'e2e'],
  },
  images: {
    loader: 'custom',
    loaderFile: './src/lib/imageLoader.js',
    domains: ['admirable-douhua-9246c6.netlify.app', 'i.ibb.co.com'],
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
