import type { GetServerSideProps } from 'next';
import { channels, origin } from '@/utils/seo';

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const paths = new Set(channels);
  await Promise.all(['docs', 'knowledge'].map(async section => {
    try {
      const source = section === 'docs' ? 'cgp-documents' : 'cgp-knowledge';
      const response = await fetch('https://admin.cityguidepro.ca/api/' + source + '/published', {
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error('Feed unavailable');
      const { documents } = await response.json();
      for (const { slug } of documents) {
        if (typeof slug === 'string' && slug && !/[/?#]/.test(slug) && !/^\.{1,2}$/.test(slug))
          paths.add(section + '/' + encodeURIComponent(slug));
      }
    } catch {
      console.warn('Sitemap feed unavailable', section);
    }
  }));
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    Array.from(paths, path => '<url><loc>' + origin + '/' + path + '/</loc></url>').join('\n') +
    '\n</urlset>');
  return { props: {} };
};
export default function Sitemap() { return null; }
