import type { NextApiRequest, NextApiResponse } from 'next';
import { loadResorts } from '@/server/resorts';
import { recommended } from '@/data/public-resorts';

export default async function highlights(
  _req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (_req.query.view === 'rails') {
      const items = recommended(await loadResorts('directory'));
      res.setHeader('CDN-Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      return res.json(
        items.map(
          ({
            slug,
            name,
            nameZh,
            city,
            coverImage,
            totalTrails,
            totalLifts,
            verticalDrop,
            guide,
          }) => ({
            slug,
            name,
            nameZh,
            city,
            coverImage,
            totalTrails,
            totalLifts,
            verticalDrop,
            guide: { links: { school: guide.links.school } },
          }),
        ),
      );
    }
    const resorts = recommended(await loadResorts('highlights')).slice(0, 3);
    res.setHeader('CDN-Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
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
