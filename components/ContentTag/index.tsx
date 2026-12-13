import styles from './index.module.scss';

type Props = {
  children: string;
  className?: string;
  showHash?: boolean;
};

export default function ContentTag({ children, className = '', showHash = true }: Props) {
  const label = children.replace(/^#\s*/, '').trim() || '未分类';

  return (
    <span
      className={`${styles.tag} ${className}`.trim()}
      aria-label={`标签：${label}`}
    >
      {showHash && <span aria-hidden="true">#</span>}
      <span className={styles.label}>{label}</span>
    </span>
  );
}
