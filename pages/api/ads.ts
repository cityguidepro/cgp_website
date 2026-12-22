import type { NextApiRequest, NextApiResponse } from 'next';

export default async function ads(req: NextApiRequest, res: NextApiResponse) {
  const page = req.query.page;
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).end();
  if (typeof page !== 'string' || !['home', 'news', 'pal', 'market', 'knowledge', 'docs'].includes(page))
    return res.status(400).end();
  const hub =
    process.env.NODE_ENV === 'development' && !process.env.VERCEL
      ? (page === 'docs' ? process.env.CGP_LOCAL_DOCS_ADS_HUB : undefined) ||
        process.env.CGP_LOCAL_ADS_HUB || 'http://127.0.0.1:3022'
      : 'https://admin.cityguidepro.ca';
  try {
    const response = await fetch(new URL('/api/ads?page=' + page, hub), {
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw Error();
    const { configured, slots } = await response.json();
    return res.json({ configured, slots });
  } catch {
    return res.status(503).json({ slots: {} });
  }
}
