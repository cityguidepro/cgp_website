import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  res.setHeader(
    'Set-Cookie',
    `cgp-admin-session=; HttpOnly; SameSite=Lax; Max-Age=0; Path=/${
      process.env.NODE_ENV === 'production' ? '; Secure' : ''
    }`,
  );
  return res.status(200).json({ ok: true });
}
