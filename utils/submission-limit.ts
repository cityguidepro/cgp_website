import type { NextApiRequest } from 'next';
const requests = new Map<string, { until: number; count: number }>();

export function limited(req: NextApiRequest) {
  const now = Date.now();
  const ip = process.env.VERCEL
    ? String(req.headers['x-vercel-forwarded-for'] || req.socket.remoteAddress)
    : req.socket.remoteAddress || 'local';
  const current = requests.get(ip);
  if (current && current.until > now) return ++current.count > 6;
  for (const [key, value] of Array.from(requests))
    if (value.until <= now) requests.delete(key);
  if (requests.size >= 5000) return true;
  requests.set(ip, { until: now + 60000, count: 1 });
  return false;
}
