import Link from 'next/link';
import { Tray } from '@/components/icons';
import styles from './index.module.scss';

type Props = { title: string; description?: string; actionLabel?: string; actionHref?: string; icon?: React.ReactNode; minimal?: boolean; compact?: boolean };
export default function EmptyState({ title, description, actionLabel, actionHref, icon, minimal, compact }: Props) {
  if (minimal) return (
    <section className={styles.minimal}>
      {icon}
      <strong>{title}</strong>
      {description && <span>{description}</span>}
      {actionLabel && actionHref && <Link href={actionHref}>{actionLabel}</Link>}
    </section>
  );
  return <section className={`${styles.empty} ${compact ? styles.compact : ''}`}>
    <span className={styles.icon}>{icon || <Tray size={28} />}</span><h2>{title}</h2>
    {description && <p>{description}</p>}
    {actionLabel && actionHref && <Link href={actionHref}>{actionLabel}</Link>}
  </section>;
}
