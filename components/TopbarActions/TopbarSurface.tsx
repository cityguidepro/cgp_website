import type { ReactNode } from 'react';
import styles from './surface.module.scss';

export default function TopbarSurface({
  children,
  className,
  embedded = false,
}: {
  children: ReactNode;
  className: string;
  embedded?: boolean;
}) {
  return (
    <header
      className={`${styles.surface} ${className}`}
      data-embedded={embedded || undefined}
    >
      {children}
    </header>
  );
}
