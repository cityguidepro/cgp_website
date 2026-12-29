import { campgroundPhoto, loadCamping } from '@/server/camping';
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
    const [page, slug, article] = parts;
    const directory = page === 'campgrounds';
    const data = await loadCamping(directory ? 'directory' : undefined, directory ? slug : undefined);
    if (directory) {
      data.overview = null;
      data.camps = data.camps.map((camp) => {
        if (camp.slug === slug) return camp;
        const { access, zones, fees, season, facilities, rules, reservations, ...card } = camp;
        return card;
      });
      data.sections = slug ? data.sections.flatMap((section) => {
        const articles = section.articles
          .filter((post) => post.relatedCamp?.slug === slug)
          .map((post) => ({ ...post, content: { root: { type: 'root' } } }));
        return articles.length ? [{ ...section, articles }] : [];
      }) : [];
    }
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
      const photo = campgroundPhoto(camp);
      if (photo) Object.assign(camp, photo);
    }
    const localize = (value: string) =>
      Object.prototype.hasOwnProperty.call(copy, value) ? copy[value] : value;
    const translateBlock = (
      block: (typeof data.sections)[number]['articles'][number]['content']['root'],
    ) => {
      if (block.text) block.text = localize(block.text);
      block.children?.forEach(translateBlock);
    };
    for (const section of data.sections) {
      for (const entry of [section, ...section.articles]) {
        entry.titleZh =
          locale === 'en'
            ? entry.title
            : localize(entry.titleZh || entry.title);
        entry.summary = localize(entry.summary);
      }
      for (const post of section.articles) {
        translateBlock(post.content.root);
        const linked = data.camps.find(
          (c) => c.slug === post.relatedCamp?.slug,
        );
        if (!post.cover && linked?.cover && linked.credit) {
          post.cover = linked.cover;
          post.photoSource = linked.photoSource || linked.sourceUrl;
          post.coverAlt = linked.title;
          post.credit = linked.title + ' · ' + linked.credit;
        }
      }
    }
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
    if (page === 'learn' && slug && !article) {
      const prefix = locale && locale !== 'cn' ? '/' + locale : '';
      return {
        redirect: {
          destination: prefix + '/camping-guide/learn/#chapter-' + slug,
          permanent: false,
        },
      };
    }
    return { props: { ...i18n, parts, data } };
  } catch {
    res.statusCode = 503;
    return { props: { ...i18n, parts, data: null } };
  }
};
