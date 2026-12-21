import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { CaretLeft, CaretRight } from '@/components/icons';
import styles from './index.module.scss';

type Destination = { title: string; href: string };
type Props = {
  label: string;
  previous?: Destination | null;
  next?: Destination | null;
};

export default function PageNavigation({ label, previous, next }: Props) {
  const { t } = useTranslation('common');
  if (!previous && !next) return null;
  return (
    <nav className={styles.pageNavigation} aria-label={label}>
      {previous ? (
        <Link href={previous.href} rel="prev">
          <CaretLeft aria-hidden />
          <span>
            <small>{t('上一篇')}</small>
            <strong>{previous.title}</strong>
          </span>
        </Link>
      ) : <span />}
      {next ? (
        <Link href={next.href} rel="next" className={styles.nextLink}>
          <span>
            <small>{t('下一篇')}</small>
            <strong>{next.title}</strong>
          </span>
          <CaretRight aria-hidden />
        </Link>
      ) : <span />}
    </nav>
  );
}
