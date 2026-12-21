import { useEffect, useState, type ReactNode } from 'react';
import styles from './index.module.scss';
export default function Skeleton({ width = '100%', height = 16, radius }: { width?: string | number; height?: number; radius?: number }) {
  return <span className={styles.skeleton} style={{ width, height, borderRadius: radius ?? 'var(--radius-sm)' }} aria-hidden="true" />;
}

// Delay the entire placeholder, including card borders, for fast requests.
export function SlowLoad({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 400);
    return () => window.clearTimeout(timer);
  }, []);
  return visible ? <>{children}</> : null;
}
