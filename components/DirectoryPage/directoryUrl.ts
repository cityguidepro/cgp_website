import type { ParsedUrlQuery } from 'querystring';
import { categories } from './demo';
import { coverageOptions, languageOptions } from './filters';
import type { Filters } from './business';

const categoryCodes: Record<string, string> = {
  仓库: 'warehouse',
  国际物流: 'international-logistics',
  本地配送: 'local-delivery',
  电商技术: 'ecommerce-tech',
  品牌与设计: 'branding-design',
  营销运营: 'marketing',
  内容制作: 'content-production',
  财税与法律: 'tax-legal',
  本地销售: 'local-sales',
  售后服务: 'after-sales',
};
const languages = ['en', 'fr', 'zh', 'es', 'cmn', 'yue'];
const areas = ['ca', 'ab', 'bc', 'mb', 'nb', 'nl', 'ns', 'on', 'pe', 'qc', 'sk', 'yt', 'nt', 'nu'];

export function readDirectoryUrl(params: ParsedUrlQuery) {
  const get = (key: string) => {
    const value = params[key];
    return typeof value === 'string' ? value : '';
  };
  return {
    category: categories.find(label => categoryCodes[label] === get('category')) || '',
    lang: languageOptions[languages.indexOf(get('lang'))]?.[0] || '',
    area: coverageOptions[areas.indexOf(get('area'))]?.[0] || '',
    sub: get('sub'),
    q: get('q'),
    sort: ['name', 'review'].includes(get('sort')) ? get('sort') : '',
  };
}

export type DirectorySelection = Record<'category' | 'lang' | 'area' | 'sub' | 'q' | 'sort', string> & {
  filters: Filters;
};

export function directoryHref(params: ParsedUrlQuery, state: DirectorySelection) {
  const query = { ...params };
  for (const key of Object.keys(query)) {
    if (key.startsWith('f_') || ['category', 'lang', 'area', 'sub', 'q', 'sort'].includes(key))
      delete query[key];
  }
  if (state.category) query.category = categoryCodes[state.category];
  if (state.lang) query.lang = languages[languageOptions.findIndex(([v]) => v === state.lang)];
  if (state.area) query.area = areas[coverageOptions.findIndex(([v]) => v === state.area)];
  if (state.sub) query.sub = state.sub;
  if (state.q.trim()) query.q = state.q.trim();
  if (state.sort) query.sort = state.sort;
  for (const [key, value] of Object.entries(state.filters)) {
    if (value) query['f_' + key] = value;
  }
  return { pathname: '/directory', query };
}

export function categorySuffix(category: string) {
  return category ? '?category=' + categoryCodes[category] : '';
}
