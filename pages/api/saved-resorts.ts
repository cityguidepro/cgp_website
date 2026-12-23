import type { NextApiRequest, NextApiResponse } from 'next';
import { loadResorts } from '@/server/resorts';

export default async function catalog(_: NextApiRequest, res: NextApiResponse) {
  try {
    const resorts = await loadResorts();
    res.json(resorts.map(({ id, slug, name }) => ({ id, slug, name })));
  } catch {
    res.status(503).end();
  }
}
