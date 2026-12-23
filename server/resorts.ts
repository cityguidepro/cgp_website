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
export function loadResorts(): Promise<ResortInfo[]>;
export function loadResorts(view: 'highlights'): Promise<Highlight[]>;
export async function loadResorts(view?: 'highlights'): Promise<Highlight[]> {
  const origin =
    process.env.CGP_RESORT_HUB ||
    process.env.CGP_LEARN_HUB ||
    'https://admin.cityguidepro.ca';
  const url = new URL('/api/ski-directory', origin);
  if (view) url.searchParams.set('view', view);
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
    const [catalog, i18n] = await Promise.all([loadResorts(), translations]);
    const id = params?.id;
    if (
      id &&
      !catalog.some((r) => r.slug === id || (r.id > 0 && String(r.id) === id))
    ) {
      if (
        process.env.NEXT_PUBLIC_ENABLE_DEMO_CONTENT !== 'true' ||
        !/^10[1-6]$/.test(String(id))
      )
        return { notFound: true as const };
    }
    return { props: { ...i18n, catalog } };
  } catch {
    res.statusCode = 503;
    return { props: { ...(await translations), catalog: null } };
  }
}
