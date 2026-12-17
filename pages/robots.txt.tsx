import type { GetServerSideProps } from 'next';
import { origin } from '@/utils/seo';

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('User-agent: *\nDisallow: /api/\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n');
  return { props: {} };
};
export default function Robots() { return null; }
