import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/index.html',
        destination: '/',
        permanent: true,
      },
      {
        source: '/hadith/hadith.html',
        destination: '/hadith',
        permanent: true,
      },
      {
        source: '/player',
        destination: '/read',
        permanent: true,
      },
      {
        source: '/player/index.html',
        destination: '/read',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
