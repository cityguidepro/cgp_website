/** @type {import('next-i18next').UserConfig} */
const path = require('path');
module.exports = {
  i18n: {
    localeDetection: false,
    defaultLocale: 'cn',
    locales: ['tc', 'en', 'cn'],
    localePath: path.resolve('./public/locales'),
  },
};
