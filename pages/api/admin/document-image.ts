import type { NextApiRequest, NextApiResponse } from 'next';
import { isAdminRequest } from '@/utils/admin-auth';

export const config = {
  api: { bodyParser: false },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (!isAdminRequest(req))
    return res.status(401).json({ message: 'Unauthorized' });
  if (req.method !== 'POST')
    return res.status(405).json({ message: 'Method not allowed' });

  const base = process.env.ADMIN_API_URL || process.env.NEXT_PUBLIC_API_URL;
  const token = process.env.ADMIN_API_TOKEN;
  if (!base || !token)
    return res
      .status(500)
      .json({ message: 'Admin API environment is not configured' });

  const options: RequestInit & { duplex: 'half' } = {
    method: 'POST',
    headers: {
      'Content-Type': req.headers['content-type'] || 'multipart/form-data',
      'X-Admin-Token': token,
    },
    body: req as any,
    duplex: 'half',
  };
  const response = await fetch(`${base}/admin/documents/upload`, options);
  const data = await response.json();
  const publicBase = process.env.NEXT_PUBLIC_API_URL;
  if (data?.code === 0 && data?.data?.url && publicBase) {
    const imagePath = new URL(data.data.url).pathname;
    data.data.url = `${publicBase.replace(/\/$/, '')}${imagePath}`;
  }
  return res.status(response.status).json(data);
}
