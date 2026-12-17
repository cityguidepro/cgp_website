export const main = 'cityguidepro.ca';
export const local = 'local.' + main;
export const trade = 'trade.' + main;
export const channels: Record<string, string[]> = {
  [main]: ['explore', 'news', 'docs'],
  [local]: ['local-service', 'pal', 'market', 'real-estate'],
  [trade]: ['directory', 'knowledge'],
};
export function site(host = '') {
  return Object.hasOwnProperty.call(channels, host) ? host : main;
}
export function canonical(path: string, locale = 'cn') {
  const clean = path.split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
  const host = Object.keys(channels).find(h => channels[h].includes(clean.split('/')[0]));
  if (!host) return;
  return 'https://' + host + '/' + (locale === 'cn' ? '' : locale + '/') + clean + '/';
}
