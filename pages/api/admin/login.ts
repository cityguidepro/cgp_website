import type { NextApiRequest, NextApiResponse } from 'next';
import { ADMIN_COOKIE, adminPassword, adminSessionToken, adminUsername } from '@/utils/admin-auth';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const username = adminUsername();
  const password = adminPassword();
  const sessionToken = adminSessionToken();
  if (!username || !password || !sessionToken) {
    return res.status(503).json({ message: '管理员环境变量尚未配置' });
  }
  const { username: inputUsername, password: inputPassword } = req.body ?? {};

  if (inputUsername !== username || inputPassword !== password) {
    return res.status(401).json({ message: '管理员账号或密码不正确' });
  }

  res.setHeader(
    'Set-Cookie',
    `${ADMIN_COOKIE}=${encodeURIComponent(
      sessionToken,
    )}; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 8}; Path=/${
      process.env.NODE_ENV === 'production' ? '; Secure' : ''
    }`,
  );
  return res.status(200).json({ ok: true });
}
