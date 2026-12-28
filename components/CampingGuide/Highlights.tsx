import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { SkiRail } from '@/components/SkiGuidePage/SkiRail';
import styles from '@/components/SkiGuidePage/SkiRail.module.scss';

type CampHighlight = {
  slug: string;
  title: string;
  titleZh?: string;
  city?: string;
  region?: string;
  cover?: string;
  credit?: string;
};

export default function CampingHighlights() {
  const { t, i18n } = useTranslation('common');
  const [camps, setCamps] = useState<CampHighlight[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/camping-highlights', { signal: controller.signal })
      .then((response) => response.ok ? response.json() : [])
      .then((items) => {
        if (!controller.signal.aborted && Array.isArray(items)) setCamps(items);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  if (!camps.length) return null;

  return (
    <SkiRail title="推荐营地" href="/camping-guide/campgrounds/" compact mobileTwoColumns>
      {camps.map((camp) => (
        <Link key={camp.slug} className={styles.tile} href={`/camping-guide/campgrounds/${camp.slug}/`}>
          {camp.cover && (
            <div className={styles.photo}>
              <img src={camp.cover} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer"
                onError={(event) => { event.currentTarget.hidden = true; }} />
            </div>
          )}
          {(camp.city || camp.region) && <small>{camp.city || camp.region}</small>}
          <strong>{i18n.language === 'en' ? camp.title : camp.titleZh || camp.title}</strong>
          {camp.cover && camp.credit && (
            <small>{camp.credit.replace(/公园风景|营地实景/g, (word) => t(word))}</small>
          )}
        </Link>
      ))}
    </SkiRail>
  );
}
