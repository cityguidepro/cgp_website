import { useRouter } from 'next/router';
import Breadcrumbs, { breadcrumbPlacement } from '@/components/Dock/Breadcrumbs';
import Link from 'next/link';
import styles from './index.module.scss';

export type SecondaryNavItem = readonly [href: string, label: string];

type Props = {
  items: readonly SecondaryNavItem[];
  activePath: string;
  ariaLabel: string;
  isActive?: (href: string, activePath: string) => boolean;
};

function TabLinks({
  items,
  activePath,
  ariaLabel,
  isActive,
}: Props) {
  return (
    <nav data-channel-tabs="" className={styles.nav} aria-label={ariaLabel}>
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

export default function SecondaryNav(props: Props) {
  const { pathname } = useRouter();
  return (
    <>
      <TabLinks {...props} />
      {breadcrumbPlacement(pathname) === 'below-tabs' && (
        <div className={styles.trail}>
          <Breadcrumbs />
        </div>
      )}
    </>
  );
}
