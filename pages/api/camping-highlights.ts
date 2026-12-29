import type { NextApiRequest, NextApiResponse } from 'next';
import { campgroundPhoto, loadCamping } from '@/server/camping';

export default async function campingHighlights(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end();
  }
  res.setHeader('Cache-Control', 'no-store');
  try {
    const { camps } = await loadCamping('directory');
    const highlights = camps.slice(0, 8).map((camp) => {
      const photo = campgroundPhoto(camp) ?? camp;
      return {
        slug: camp.slug,
        title: camp.title,
        titleZh: camp.titleZh,
        city: camp.park.city,
        region: camp.park.region,
        cover: photo.credit ? photo.cover : undefined,
        credit: photo.credit,
      };
    });
    res.setHeader('CDN-Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
    return res.json(highlights);
  } catch {
    return res.status(503).json([]);
  }
}
