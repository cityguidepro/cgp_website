import type { Props } from '@/components/CampingGuide';
import photos from './camping-photos.json';

export async function loadCamping(view?: 'directory', detail?: string) {
  const url = new URL(
    '/api/camping',
    process.env.CGP_CAMPING_HUB ||
      process.env.CGP_LEARN_HUB ||
      'https://admin.cityguidepro.ca',
  );
  if (view) url.searchParams.set('view', view);
  if (detail) url.searchParams.set('detail', detail);
  const response = await fetch(url, {
    signal: AbortSignal.timeout(6000),
    redirect: 'error',
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('Camping catalog unavailable');
  const data: NonNullable<Props['data']> = await response.json();
  return data;
}

export function campgroundPhoto(camp: { slug: string; cover?: string }) {
  return camp.cover ? undefined : photos[camp.slug as keyof typeof photos];
}
