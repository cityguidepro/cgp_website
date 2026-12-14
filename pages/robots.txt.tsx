import type { GetServerSideProps } from 'next';
import { site } from '@/utils/seo';

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  const host = site(req.headers.host);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('User-agent: *\nDisallow: /api/\nAllow: /\n\nSitemap: https://' + host + '/sitemap.xml\n');
  return { props: {} };
};
export default function Robots() { return null; }
