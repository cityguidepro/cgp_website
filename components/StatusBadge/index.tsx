import styles from './index.module.scss';

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export default function StatusBadge({ children, tone = 'neutral', dot = false }: { children: React.ReactNode; tone?: StatusTone; dot?: boolean }) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{dot && <i aria-hidden="true" />}{children}</span>;
}
