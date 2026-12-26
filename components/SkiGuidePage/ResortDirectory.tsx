import { useTranslation } from 'next-i18next';
import type { ResortInfo } from '@/data/public-resorts';
import ResortCard from './ResortCard';
import css from './Filters.module.scss';

export default function ResortDirectory({
  items,
  saved,
  toggleSaved,
}: {
  items: ResortInfo[];
  saved: number[];
  toggleSaved: (id: number) => void;
}) {
  const { t } = useTranslation('common');
  return (
    <section className={css.directory} aria-label={t('雪场列表')}>
      {items.map((resort) => (
        <ResortCard
          key={resort.slug}
          resort={resort}
          directory
          saved={saved.includes(resort.id)}
          onToggleSaved={() => toggleSaved(resort.id)}
        />
      ))}
    </section>
  );
}
