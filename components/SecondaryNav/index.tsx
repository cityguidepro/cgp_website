import Link from 'next/link';
import styles from './index.module.scss';

export type SecondaryNavItem = readonly [href: string, label: string];

type Props = {
  items: readonly SecondaryNavItem[];
  activePath: string;
  ariaLabel: string;
  isActive?: (href: string, activePath: string) => boolean;
};

export default function SecondaryNav({
  items,
  activePath,
  ariaLabel,
  isActive,
}: Props) {
  return (
    <nav className={styles.nav} aria-label={ariaLabel}>
      {items.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          className={
            isActive?.(href, activePath) ?? activePath === href
              ? styles.active
              : ''
          }
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
