import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://blackfire-paas.vercel.app/api/:path*',
      },
      {
        source: '/blob/:path*',
        destination: 'https://fpnpmcdn.net/:path*',
      },
      {
        source: '/fp/:path*',
        destination: 'https://eu.api.fpjs.io/:path*',
      },
    ];
  },
};

export default nextConfig;
