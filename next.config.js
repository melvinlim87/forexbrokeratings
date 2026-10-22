/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  // Lets a verification build run beside `next dev` without sharing its cache (NEXT_DIST_DIR=.next-build).
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: {
    // Static export requires unoptimized images (no server-side image API)
    unoptimized: true,
    domains: ['images.pexels.com', 'via.placeholder.com', 'logo.clearbit.com', 'www.google.com'],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  trailingSlash: true,
  webpack: (config) => {
    config.module.rules.push({
      test: /\.md$/,
      type: 'asset/source',
    });
    return config;
  },
};

module.exports = nextConfig;
