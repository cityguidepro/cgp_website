import { ChannelTabs, type ChannelTabsProps } from '@/shared/cgp/ChannelTabs';
import { useRouter } from 'next/router';
import Breadcrumbs, { breadcrumbPlacement } from '@/components/Dock/Breadcrumbs';
import Link from 'next/link';
import styles from './index.module.scss';

export type SecondaryNavItem = readonly [href: string, label: string];

type Props = Omit<ChannelTabsProps, 'renderLink'>;

export default function SecondaryNav(props: Props) {
  const { pathname } = useRouter();
  return (
    <>
      <ChannelTabs {...props} renderLink={(link, key) => <Link key={key} {...link} />} />
      {breadcrumbPlacement(pathname) === 'below-tabs' && (
        <div className={styles.trail}>
          <Breadcrumbs />
        </div>
      )}
    </>
  );
}
