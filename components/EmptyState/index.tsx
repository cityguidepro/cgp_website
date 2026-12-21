import { EmptyState as StandardEmptyState } from '@/shared/cgp/Admin';
import Link from 'next/link';
import { Tray } from '@/components/icons';
import styles from './index.module.scss';

type Props = { title: string; description?: string; actionLabel?: string; actionHref?: string; icon?: React.ReactNode; minimal?: boolean; compact?: boolean };
export default function EmptyState({ title, description, actionLabel, actionHref, icon, minimal, compact }: Props) {
  return <StandardEmptyState title={title} description={description}
    className={minimal ? styles.minimal : [styles.empty, compact && styles.compact].filter(Boolean).join(' ')}
    heading={minimal ? 'strong' : 'h2'}
    icon={minimal ? icon : <span className={styles.icon}>{icon || <Tray size={28} />}</span>}
    action={actionLabel && actionHref && <Link href={actionHref}>{actionLabel}</Link>}
  />;
}
