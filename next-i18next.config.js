/** @type {import('next-i18next').UserConfig} */
module.exports = {
  reloadOnPrerender: process.env.NODE_ENV === 'development',
  i18n: {
    localeDetection: false,
    defaultLocale: 'cn',
    locales: ['tc', 'en', 'cn'],
  },
};
