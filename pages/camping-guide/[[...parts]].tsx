import photos from '@/server/camping-photos.json';
import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import Guide, { type Props } from '@/components/CampingGuide';
export default Guide;
export const getServerSideProps: GetServerSideProps<Props> = async ({
  params,
  locale,
  res,
}) => {
  const parts = params?.parts || [];
  if (
    !Array.isArray(parts) ||
    parts.some((s) => !/^[-a-z0-9]+$/.test(s)) ||
    parts.length > 3 ||
    (parts.length && !['learn', 'campgrounds'].includes(parts[0])) ||
    (parts[0] === 'campgrounds' && parts.length > 2)
  )
    return { notFound: true };
  const i18n = await serverSideTranslations(locale || 'cn', ['common']);
  try {
    const url = new URL(
      '/api/camping',
      process.env.CGP_CAMPING_HUB ||
        process.env.CGP_LEARN_HUB ||
        'https://admin.cityguidepro.ca',
    );
    const response = await fetch(url, {
      signal: AbortSignal.timeout(6000),
      redirect: 'error',
      cache: 'no-store',
    });
    if (!response.ok) throw Error();
    const data: NonNullable<Props['data']> = await response.json();
    // Match the exact CMS copy so an edit never displays a stale translation.
    const copy: Record<string, string> =
      locale === 'en'
        ? (await import('../../public/locales/en/camping.json')).default
        : locale === 'tc'
        ? (await import('../../public/locales/tc/camping.json')).default
        : {};
    if (data.overview) {
      data.overview.summary =
        copy[data.overview.summary] ?? data.overview.summary;
    }
    // As in ResortCover, prefer CMS media. Official links are not imported into the media library.
    for (const camp of data.camps) {
      for (const field of [
        'summary',
        'zones',
        'facilities',
        'access',
        'reservations',
        'rules',
        'fees',
        'season',
      ] as const) {
        const value = camp[field];
        if (value && copy[value]) camp[field] = copy[value];
      }
      const photo = photos[camp.slug as keyof typeof photos];
      if (!camp.cover && photo) Object.assign(camp, photo);
    }
    const [page, slug, article] = parts;
    if (
      page === 'campgrounds' &&
      slug &&
      !data.camps.some((c) => c.slug === slug)
    )
      return { notFound: true };
    if (
      page === 'learn' &&
      slug &&
      !data.sections.some(
        (s) =>
          s.slug === slug &&
          (!article || s.articles.some((a) => a.slug === article)),
      )
    )
      return { notFound: true };
    return { props: { ...i18n, parts, data } };
  } catch {
    res.statusCode = 503;
    return { props: { ...i18n, parts, data: null } };
  }
};
