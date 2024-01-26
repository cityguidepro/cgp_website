/** @type {import('next').NextConfig} */
const { i18n } = require('./next-i18next.config');

const nextConfig = {
  i18n,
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
