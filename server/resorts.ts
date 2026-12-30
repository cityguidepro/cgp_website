import type { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import type { ResortInfo } from '@/data/public-resorts';

// Preserve pre-CMS numeric bookmarks and browser favourites without reusing those IDs.
const legacy = new Map([
  ['cypress-mountain', 3],
  ['grouse-mountain', 1],
  ['mt-seymour', 2],
  ['whistler-blackcomb', 4],
  ['sasquatch-mountain-resort', 7],
]);
type Highlight = Pick<ResortInfo, 'id' | 'slug' | 'name' | 'nameZh' | 'city' | 'featured' | 'totalTrails' | 'totalLifts' | 'verticalDrop' | 'beginnerPercentage'>;
function resortCard(resort: ResortInfo): ResortInfo {
  return {
    ...resort,
    alerts: '',
    timezone: '',
    guide: {
      ...resort.guide,
      terrain: '',
      snow: '',
      weather: '',
      camera: '',
    },
  };
}

export function loadResorts(view?: 'directory', detail?: string): Promise<ResortInfo[]>;
export function loadResorts(view: 'highlights'): Promise<Highlight[]>;
export async function loadResorts(view?: 'highlights' | 'directory', detail?: string): Promise<Highlight[]> {
  const origin =
    process.env.CGP_RESORT_HUB ||
    process.env.CGP_LEARN_HUB ||
    'https://admin.cityguidepro.ca';
  const url = new URL('/api/ski-directory', origin);
  if (view) url.searchParams.set('view', view);
  if (detail) url.searchParams.set('detail', detail);
  const response = await fetch(url, {
    signal: AbortSignal.timeout(6000),
    redirect: 'error',
    cache: 'no-store',
  });
  if (!response.ok) throw Error('Resort service unavailable');
  const { resorts } = await response.json();
  if (!Array.isArray(resorts)) throw Error('Invalid resort catalog');
  return resorts.map((r: ResortInfo) => ({
    ...r,
    id: legacy.get(r.slug) ?? -r.id,
  }));
}
export async function resortProps({
  res,
  locale,
  params,
}: GetServerSidePropsContext) {
  res.setHeader('Cache-Control', 'private, no-store');
  const translations = serverSideTranslations(locale ?? 'en', ['common']);
  try {
    const id = typeof params?.id === 'string' ? params.id : undefined;
    const demo = process.env.NEXT_PUBLIC_ENABLE_DEMO_CONTENT === 'true' &&
      /^10[1-6]$/.test(id ?? '');
    const detail = id && (Array.from(legacy).find(([, legacyId]) => String(legacyId) === id)?.[0] ?? id);
    const [resorts, i18n] = await Promise.all([
      demo ? loadResorts() : loadResorts('directory', detail),
      translations,
    ]);
    const language = locale ?? 'en';
    const messages = i18n._nextI18Next?.initialI18nStore[language]?.common as Record<string, unknown> | undefined;
    const translate = (value: string) => {
      const message = messages?.[value];
      return typeof message === 'string' ? message : value;
    };
    const localized = resorts.map((r) => {
      if (language === 'cn' || !['big-white', 'sun-peaks'].includes(r.slug)) return r;
      const guide = { ...r.guide };
      for (const key of ['access', 'terrain', 'lessons', 'weather', 'snow', 'camera'] as const) {
        guide[key] = translate(guide[key]);
      }
      return { ...r, guide, summary: translate(r.summary),
        nameZh: language === 'tc' ? translate(r.nameZh) : r.nameZh };
    });
    const catalog = demo ? localized : localized.map((resort) =>
      resort.slug === detail ? resort : resortCard(resort),
    );
    if (
      id &&
      !catalog.some((r) => r.slug === id || (r.id > 0 && String(r.id) === id))
    ) {
      if (!demo) return { notFound: true as const };
    }
    return { props: { ...i18n, catalog } };
  } catch {
    res.statusCode = 503;
    return { props: { ...(await translations), catalog: null } };
  }
}
