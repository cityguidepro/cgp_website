export const origin = 'https://cityguidepro.ca';
export const channels = [
  'explore', 'news', 'commerce-news', 'docs', 'local-service', 'pal', 'market', 'real-estate', 'ski-guide', 'directory', 'sites', 'knowledge', 'tools', 'demands',
];

export function canonical(path: string, locale = 'cn') {
  const clean = path.split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
  if (!channels.includes(clean.split('/')[0]) && !/^post\/\d+$/.test(clean)) return;
  return origin + '/' + (locale === 'cn' ? '' : locale + '/') + clean + '/';
}
