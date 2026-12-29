import { limited } from '@/utils/submission-limit';
import {
  addReceipt,
  receiptName,
  directoryHub,
} from '@/utils/provider-receipts';
import type { NextApiRequest, NextApiResponse } from 'next';

export const config = { api: { bodyParser: { sizeLimit: '4kb' } } };
export default async function submit(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  if (
    req.headers['x-provider-submission'] !== '1' ||
    !req.headers['content-type']?.startsWith('application/json') ||
    req.headers['sec-fetch-site'] === 'cross-site'
  )
    return res.status(403).end();
  const url = req.body?.url;
  if (typeof url !== 'string' || !url.trim() || url.length > 1024)
    return res.status(400).end();
  if (limited(req)) return res.status(429).end();
  const secret = process.env.CGP_SUBMIT_SECRET;
  if (!secret || secret.length < 32) return res.status(503).end();
  const hub = directoryHub;
  if (!hub) return res.status(503).end();
  try {
    const response = await fetch(new URL('/api/cgp-providers/submit', hub), {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json', 'x-cgp-submit': secret },
      body: JSON.stringify({ url }),
      signal: AbortSignal.timeout(27000),
    });
    if (!response.ok)
      return res
        .status(
          [400, 422, 429].includes(response.status) ? response.status : 503,
        )
        .end();
    const { domain, published, createdId } = await response.json();
    if (!domain) return res.status(502).end();
    const created = Number.isSafeInteger(createdId);
    if (created)
      res.setHeader(
        'Set-Cookie',
        addReceipt(createdId, req.cookies[receiptName]),
      );
    return res
      .status(200)
      .json({ domain, published: published === true, created });
  } catch {
    return res.status(503).end();
  }
}
