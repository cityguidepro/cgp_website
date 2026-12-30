import type { NextApiRequest, NextApiResponse } from 'next';
import { isAdminRequest } from '@/utils/admin-auth';
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!isAdminRequest(req)) return res.status(401).json({ message: 'Unauthorized' });
  const base = process.env.ADMIN_API_URL || process.env.NEXT_PUBLIC_API_URL;
  const token = process.env.ADMIN_API_TOKEN;
  if (!base || !token) return res.status(500).json({ message: 'Admin API environment is not configured' });
  const response = await fetch(`${base}/admin/learning-materials`, { method: req.method === 'POST' ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token }, body: req.method === 'POST' ? JSON.stringify(req.body) : undefined });
  return res.status(response.status).json(await response.json());
}
