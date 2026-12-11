/** @type {import('next').NextConfig} */
const nextConfig = {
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
