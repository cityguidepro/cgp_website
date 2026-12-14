export const languageTag = (locale?: string) =>
  locale === 'en' ? 'en-CA' : locale === 'tc' ? 'zh-Hant' : 'zh-Hans';
