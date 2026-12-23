import type { NextApiRequest, NextApiResponse } from 'next';
import { loadResorts } from '@/server/resorts';
import { recommended } from '@/data/public-resorts';

export default async function highlights(
  _req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const resorts = recommended(await loadResorts('highlights')).slice(0, 3);
    res.json(
      resorts.map(
        ({
          id,
          slug,
          name,
          nameZh,
          city,
          totalTrails,
          totalLifts,
          verticalDrop,
          beginnerPercentage,
        }) => ({
          id,
          slug,
          name,
          nameZh,
          city,
          totalTrails,
          totalLifts,
          verticalDrop,
          beginnerPercentage,
        }),
      ),
    );
  } catch {
    res.status(503).json([]);
  }
}
