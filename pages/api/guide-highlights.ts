import type { NextApiRequest, NextApiResponse } from 'next';
import type { LearnProps } from '@/components/SkiLearn';
import { loadCamping } from '@/server/camping';
import englishSki from '@/public/locales/en/ski-catalog.json';
import englishCamping from '@/public/locales/en/camping.json';
import traditionalSki from '@/public/locales/tc/ski-catalog.json';
import traditionalCamping from '@/public/locales/tc/camping.json';

const articleLimit = 17;

async function skiArticles(locale: string) {
  const hub = process.env.CGP_LEARN_HUB ||
    (process.env.NODE_ENV === 'development' && !process.env.VERCEL
      ? 'http://127.0.0.1:3021'
      : 'https://admin.cityguidepro.ca');
  const response = await fetch(new URL('/api/ski-learn', hub), {
    signal: AbortSignal.timeout(6000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Ski catalog unavailable');
  const { articles, categories }: NonNullable<LearnProps['data']> = await response.json();
  return articles.flatMap((article) => {
    const chapter = categories.find((item) => item.id === article.category);
    if (!chapter) return [];
    return [{
      title: titleFor(article, locale, traditionalSki),
      summary: summaryFor(article.summary, locale, englishSki, traditionalSki),
      href: `/ski-guide/learn/${chapter.slug}/${article.slug}/?preview=off`,
    }];
  }).slice(0, articleLimit);
}

async function campingArticles(locale: string) {
  const { sections } = await loadCamping();
  return sections.flatMap((section) => section.articles.map((article) => ({
    title: titleFor(article, locale, traditionalCamping),
    summary: summaryFor(article.summary, locale, englishCamping, traditionalCamping),
    href: `/camping-guide/learn/${section.slug}/${article.slug}/`,
  }))).slice(0, articleLimit);
}

function titleFor(
  entry: { title: string; titleZh?: string },
  locale: string,
  traditional: Record<string, string>,
) {
  if (locale === 'en') return entry.title || entry.titleZh;
  const title = entry.titleZh || entry.title;
  return locale === 'tc' ? traditional[title] ?? title : title;
}

function summaryFor(
  summary: string | undefined,
  locale: string,
  english: Record<string, string>,
  traditional: Record<string, string>,
) {
  if (!summary) return undefined;
  const dictionary = locale === 'en' ? english : locale === 'tc' ? traditional : undefined;
  return dictionary?.[summary] ?? summary;
}

export default async function guideHighlights(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end();
  }
  res.setHeader('Cache-Control', 'no-store');
  const locale = typeof req.query.locale === 'string' ? req.query.locale : 'cn';
  const [ski, camping] = await Promise.allSettled([skiArticles(locale), campingArticles(locale)]);
  if (ski.status === 'fulfilled' && camping.status === 'fulfilled') {
    res.setHeader('CDN-Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
  }
  return res.json({
    ski: ski.status === 'fulfilled' ? ski.value : [],
    camping: camping.status === 'fulfilled' ? camping.value : [],
  });
}
