import type { GetServerSideProps } from 'next';
import { channels, site, main, trade } from '@/utils/seo';

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  const host = site(req.headers.host);
  const paths = new Set(channels[host]);
  const section = host === main ? 'docs' : host === trade ? 'knowledge' : '';
  if (section) {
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
      console.warn('Sitemap is using channel pages only');
    }
  }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    Array.from(paths, path => '<url><loc>https://' + host + '/' + path + '/</loc></url>').join('\n') +
    '\n</urlset>');
  return { props: {} };
};
export default function Sitemap() { return null; }
