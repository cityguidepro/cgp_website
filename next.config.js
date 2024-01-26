/** @type {import('next').NextConfig} */
const path = require('path');
const { i18n } = require('./next-i18next.config');

const nextConfig = {
  i18n,
  localePath: path.resolve('./public/locales'),
  reactStrictMode: true,
  trailingSlash: true,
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
