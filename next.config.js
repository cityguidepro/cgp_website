/** @type {import('next').NextConfig} */
const { i18n } = require('./next-i18next.config');

const nextConfig = {
  i18n,
  experimental: {
    outputFileTracingIncludes: {
      "/*": ["./public/locales/**/*.json"],
    },
  },
  env: {
    NEXT_PUBLIC_HIDE_SIDEBAR_ENTRIES: String(process.env.VERCEL_ENV === 'production'),
    NEXT_PUBLIC_ENABLE_DEMO_CONTENT: String(
      !process.env.VERCEL_ENV &&
      (process.env.NEXT_PUBLIC_ENABLE_DEMO_CONTENT === 'true' ||
        (process.env.NODE_ENV === 'development' &&
          process.env.NEXT_PUBLIC_ENABLE_DEMO_CONTENT !== 'false')),
    ),
  },
  reactStrictMode: true,
  trailingSlash: true,
  distDir: process.env.BUILD_DIR || '.next',
  images: {
    unoptimized: true,
    /*
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'img.cityguidepro.com',
        port: '',
        pathname: '/img/**',
      },
    ],
    */
  },
  async redirects() {
    return [
      {
        source: '/dock/settings/',
        destination: '/dock/settings/profile/',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
