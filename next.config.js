/** @type {import('next').NextConfig} */
const nextConfig = {
  // next lint only checks src/ (and app/, pages/, …) by default; tests live outside src/.
  eslint: {
    dirs: ['src', '__tests__', 'e2e'],
  },
  images: {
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
