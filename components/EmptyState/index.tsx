import Link from 'next/link';
import { Tray } from '@phosphor-icons/react';
import styles from './index.module.scss';

type Props = { title: string; description?: string; actionLabel?: string; actionHref?: string; icon?: React.ReactNode; compact?: boolean };
export default function EmptyState({ title, description, actionLabel, actionHref, icon, compact }: Props) {
  return <section className={`${styles.empty} ${compact ? styles.compact : ''}`}>
    <span className={styles.icon}>{icon || <Tray size={28} />}</span><h2>{title}</h2>
    {description && <p>{description}</p>}
    {actionLabel && actionHref && <Link href={actionHref}>{actionLabel}</Link>}
  </section>;
}
