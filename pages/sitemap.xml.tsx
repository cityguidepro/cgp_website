import type { GetServerSideProps } from 'next';
import { article } from '@api';
import { channels, origin } from '@/utils/seo';

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const paths = new Set(channels);
  const [docs, knowledge, posts] = await Promise.allSettled([
    addPublishedDocuments(paths, 'docs'),
    addPublishedDocuments(paths, 'knowledge'),
    addPublishedPosts(paths),
  ]);
  const incomplete = [docs, knowledge, posts].some((result) => result.status === 'rejected');
  if (incomplete) console.warn('Sitemap could not load all public content feeds');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', incomplete ? 'no-store' : 'public, s-maxage=300, stale-while-revalidate=600');
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    Array.from(paths, path => '<url><loc>' + origin + '/' + path + '/</loc></url>').join('\n') +
    '\n</urlset>');
  return { props: {} };
};
export default function Sitemap() { return null; }

async function addPublishedDocuments(paths: Set<string>, section: 'docs' | 'knowledge') {
  const source = section === 'docs' ? 'cgp-documents' : 'cgp-knowledge';
  const hub = (section === 'docs' ? process.env.CGP_DOCS_HUB_URL : process.env.CGP_KNOWLEDGE_HUB_URL)
    || 'https://admin.cityguidepro.ca';
  const response = await fetch(new URL(`/api/${source}/published`, hub), {
    signal: AbortSignal.timeout(5000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Published document feed unavailable');
  const { documents } = await response.json();
  for (const { slug } of documents) {
    if (typeof slug === 'string' && slug && !/[/?#]/.test(slug) && !/^\.{1,2}$/.test(slug))
      paths.add(section + '/' + encodeURIComponent(slug));
  }
}

async function addPublishedPosts(paths: Set<string>) {
  if (!process.env.NEXT_PUBLIC_API_URL) return;
  const signal = AbortSignal.timeout(8000);
  const limit = 50;
  let beforeId: number | undefined;
  // Keep the synchronous sitemap bounded on larger feeds.
  for (let page = 0; page < 10; page++) {
    const response = await article.getArticleList({ content_kind: 'feed', limit, before_id: beforeId }, signal);
    const rows = response.data?.article_list;
    if (response.code !== 0 || !Array.isArray(rows)) throw new Error('Public post feed unavailable');
    for (const row of rows) {
      if (/^[1-9]\d*$/.test(String(row.id))) paths.add(`post/${row.id}`);
    }
    if (rows.length < limit) return;
    const nextId = Number(rows[rows.length - 1].id);
    if (!Number.isSafeInteger(nextId) || nextId <= 0 || nextId === beforeId)
      throw new Error('Invalid public post feed cursor');
    beforeId = nextId;
  }
}
