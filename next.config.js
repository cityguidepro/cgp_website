/** @type {import('next').NextConfig} */
const { i18n } = require('./next-i18next.config');

const nextConfig = {
  i18n,
  reactStrictMode: true,
  trailingSlash: true,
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
