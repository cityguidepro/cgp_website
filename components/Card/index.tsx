import type { ReactNode } from 'react';
import styles from './index.module.scss';

export default function Card({
  children,
  variant = 'standard',
  className = '',
}: {
  children: ReactNode;
  variant?: 'standard' | 'spacious' | 'media';
  className?: string;
}) {
  return (
    <article className={styles[variant] + ' ' + className}>{children}</article>
  );
}
