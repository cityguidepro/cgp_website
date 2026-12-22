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
export async function loadResorts(): Promise<ResortInfo[]> {
  const origin =
    process.env.CGP_RESORT_HUB ||
    process.env.CGP_LEARN_HUB ||
    'https://admin.cityguidepro.ca';
  const response = await fetch(new URL('/api/ski-directory', origin), {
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
  const i18n = await serverSideTranslations(locale ?? 'en', ['common']);
  try {
    const catalog = await loadResorts();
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
    return { props: { ...i18n, catalog: null } };
  }
}
