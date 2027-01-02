import type { GetServerSideProps } from 'next';
import { channels, origin } from '@/utils/seo';

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const paths = new Set(channels);
  try {
    await Promise.all([
      addPublishedDocuments(paths, 'docs'),
      addPublishedDocuments(paths, 'knowledge'),
      addPublishedPosts(paths),
    ]);
    if (paths.size > 50_000) throw new Error('Sitemap URL limit exceeded');
  } catch (error) {
    console.warn('Sitemap generation failed', error);
    res.statusCode = 503;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Retry-After', '60');
    res.end('Sitemap temporarily unavailable');
    return { props: {} };
  }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    Array.from(paths).sort().map(path => '<url><loc>' + origin + '/' + path + '/</loc></url>').join('\n') +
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
  const endpoint = new URL(process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '') + '/article/sitemapPosts');
  const deadline = Date.now() + 25_000;
  let beforeId: number | null = null;
  do {
    if (beforeId !== null) endpoint.searchParams.set('before_id', String(beforeId));
    const { ids, next_before_id } = await loadPostPage(endpoint, deadline);
    if (!Array.isArray(ids) || ids.length > 1000) throw new Error('Invalid sitemap post page');

    let previousId = beforeId ?? Infinity;
    for (const id of ids) {
      if (!Number.isSafeInteger(id) || id <= 0 || id >= previousId)
        throw new Error('Invalid sitemap post order');
      paths.add(`post/${id}`);
      previousId = id;
    }
    if (paths.size > 50_000) throw new Error('Sitemap URL limit exceeded');
    if (next_before_id !== null && (ids.length === 0 || next_before_id !== previousId))
      throw new Error('Invalid sitemap post cursor');
    beforeId = next_before_id;
  } while (beforeId !== null);
}

async function loadPostPage(endpoint: URL, deadline: number) {
  for (let attempt = 0; ; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    try {
      const response = await fetch(endpoint, {
        signal: AbortSignal.timeout(Math.min(remaining, 8000)),
        redirect: 'error',
      });
      if (response.ok) return await response.json();
      if (response.status < 500 && response.status !== 429) break;
    } catch (error) {
      if (attempt > 0 || Date.now() >= deadline) throw error;
    }
    if (attempt > 0 || Date.now() >= deadline) break;
  }
  throw new Error('Sitemap post feed unavailable');
}
