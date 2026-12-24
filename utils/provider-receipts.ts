import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Provider } from '@/components/DirectoryPage/demo';

const local = process.env.NODE_ENV === 'development' && !process.env.VERCEL;
export const directoryHub = local
  ? process.env.CGP_LOCAL_SUBMIT_HUB
  : 'https://admin.cityguidepro.ca';
export const receiptName = local ? 'cgp_review_local_live' : '__Host-cgp_review';
const ttl = 90 * 86400;
function sign(payload: string, secret: string) {
  return createHmac('sha256', secret)
    .update(receiptName + ':' + payload)
    .digest('base64url');
}
export function readReceipts(value?: string): number[] {
  const secret = process.env.CGP_SUBMIT_SECRET;
  if (!value || !secret || secret.length < 32) return [];
  const [payload, signature, rest] = value.split('.');
  if (!payload || !signature || rest !== undefined) return [];
  const expected = Buffer.from(sign(payload, secret));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected))
    return [];
  const [deadline, ...ids] = payload.split('-').map(Number);
  return deadline > Date.now() &&
    ids.length <= 50 &&
    ids.every(Number.isSafeInteger)
    ? ids
    : [];
}
export function addReceipt(id: number, previous?: string) {
  const ids = [id, ...readReceipts(previous).filter((n) => n !== id)].slice(
    0,
    50,
  );
  const payload = [Date.now() + ttl * 1000, ...ids].join('-');
  const mac = sign(payload, process.env.CGP_SUBMIT_SECRET!);
  return (
    receiptName +
    '=' +
    payload +
    '.' +
    mac +
    '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' +
    ttl +
    (local ? '' : '; Secure')
  );
}
export async function pendingCards(cookie?: string): Promise<Provider[]> {
  const ids = readReceipts(cookie);
  if (!ids.length || !directoryHub) return [];
  const response = await fetch(
    new URL('/api/cgp-providers/submit', directoryHub),
    {
      method: 'POST',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
      headers: {
        'Content-Type': 'application/json',
        'x-cgp-submit': process.env.CGP_SUBMIT_SECRET!,
      },
      body: JSON.stringify({ action: 'receipts', ids }),
    },
  );
  if (!response.ok) throw Error('Cannot load submissions');
  const { cards }: { cards: Provider[] } = await response.json();
  return ids.flatMap((id) =>
    cards.filter(
      (p) => p.id === id && p.pending && /^https:\/\//i.test(p.website || ''),
    ),
  );
}
