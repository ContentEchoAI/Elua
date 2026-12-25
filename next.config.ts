import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/for/plumbers', destination: '/for/plumbing', permanent: true },
      { source: '/for/landscapers', destination: '/for/landscaping', permanent: true },
      { source: '/for/roofers', destination: '/for/roofing', permanent: true },
      { source: '/for/auto-detailers', destination: '/for/auto-detailing', permanent: true },
      { source: '/for/house-cleaners', destination: '/for/house-cleaning', permanent: true },
      { source: '/for/painters', destination: '/for/painting', permanent: true },
      { source: '/for/electricians', destination: '/for/electrical', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
