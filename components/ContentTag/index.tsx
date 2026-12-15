import styles from './index.module.scss';

type Props = {
  children: string;
  className?: string;
  showHash?: boolean;
};

export default function ContentTag({
  children,
  className = '',
  showHash = true,
}: Props) {
  const labels = showHash
    ? children
        .split(/\s+[#＃]/)
        .map((part) => part.replace(/^[#＃]\s*/, '').trim())
        .filter(Boolean)
    : [children];
  if (labels.length > 1)
    return (
      <span className={[styles.tags, className].join(' ')}>
        {labels.map((label, index) => (
          <ContentTag key={index}>{label}</ContentTag>
        ))}
      </span>
    );
  const label = labels[0] || '未分类';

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
