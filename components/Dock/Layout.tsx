import Breadcrumbs, { breadcrumbPlacement } from './Breadcrumbs';
import TopbarSurface from '@/components/TopbarActions/TopbarSurface';
import { communityModuleFor, communityModules, isCommunityEntryActive } from '@/utils/community-navigation';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAtomValue } from 'jotai';
import { useTranslation } from 'next-i18next';
import {
  Bell,
  CaretLeft,
  CaretRight,
  PlusCircle,
  Tray,
  Sliders,
  UserSquare,
} from '@/components/icons';
import CommunityTopbarStart from '@/components/TopbarActions/CommunityTopbarStart';
import TopbarActions from '@/components/TopbarActions';
import { userAtom } from '@/utils/store';
import styles from './layout.module.scss';
import LegalFooterLinks from '@/components/LegalFooterLinks';
import { notifications } from '@api';
import { accountLink } from '@/utils/account-navigation';

type Props = { children?: React.ReactNode; size?: number };

const hideSidebarEntries = process.env.NEXT_PUBLIC_HIDE_SIDEBAR_ENTRIES === 'true';

const Sidebar = React.createContext<boolean | null>(null);
export const useSidebarExpanded = () => React.useContext(Sidebar) ?? true;
export function useResponsiveSidebar(enabled: boolean, defaultExpanded = true) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  useEffect(() => {
    if (!enabled) {
      setExpanded(defaultExpanded);
      return;
    }
    const tablet = window.matchMedia('(min-width: 801px) and (max-width: 1366px)');
    const update = () => setExpanded(!tablet.matches);
    update();
    tablet.addEventListener('change', update);
    return () => tablet.removeEventListener('change', update);
  }, [enabled, defaultExpanded]);

  return [expanded, setExpanded] as const;
}

export function CommunityFrame({ children }: Props) {
  const { pathname } = useRouter();
  const showCrumbs = breadcrumbPlacement(pathname) === 'frame';
  const channelEntries = [...communityModules[communityModuleFor(pathname)].entries];
  const channelEntry = channelEntries.find(([href]) =>
    isCommunityEntryActive(pathname, href),
  );
  const channel = pathname === '/dock/publications/edit' ? 'explore' : channelEntry?.[0].slice(1);
  const { t } = useTranslation('common');
  const responsive = /^\/(explore|directory|sites|tools|demands|news|commerce-news|pal|market|camping-guide|ski-guide|real-estate|local-service)(\/|$)/.test(pathname);
  const [expanded, setExpanded] = useResponsiveSidebar(responsive, pathname !== '/[user]');
  const shell = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const update = () => shell.current?.toggleAttribute('data-scrolled', window.scrollY > 0);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div
      ref={shell}
      className={styles.shell}
      data-channel={channel}
      data-home={pathname === '/explore' ? '' : undefined}
    >
      <TopbarSurface className={styles.topbar}>
        <CommunityTopbarStart />
        <TopbarActions />
      </TopbarSurface>
      <CommunitySidebar
        expanded={expanded}
        onToggle={() => setExpanded((v) => !v)}
      />
      {showCrumbs && (
        <div className={expanded ? styles.trail : styles.trailCollapsed}>
          <Breadcrumbs
            title={pathname === '/demands/create' ? t('发布需求') : undefined}
            root={pathname === '/demands/create' ? { href: '/commerce-news', label: 'Global Trade' } : undefined}
          />
        </div>
      )}
      <Sidebar.Provider value={expanded}>{children}</Sidebar.Provider>
      <div className={`${styles.siteFooter} ${expanded ? '' : styles.siteFooterCollapsed}`}>
        <LegalFooterLinks />
      </div>
    </div>
  );
}

export default function DockLayout({ children }: Props) {
  const expanded = React.useContext(Sidebar);
  if (expanded === null)
    return (
      <CommunityFrame>
        <DockLayout>{children}</DockLayout>
      </CommunityFrame>
    );
  return (
    <main className={`${styles.main} ${!expanded ? styles.mainCollapsed : ''}`}>
      <div className="community-content">{children}</div>
    </main>
  );
}

export function CommunitySidebar({
  expanded,
  onToggle,
}: {
  expanded: boolean;
  onToggle: () => void;
}) {
  const router = useRouter();
  const { t } = useTranslation('common');
  const user = useAtomValue(userAtom);
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    setUnread(0);
    if (hideSidebarEntries || !user?.id) return;
    let current = true;
    const load = async () => {
      const result = await notifications.unread();
      if (current && result.code === 0) setUnread(result.data.unread_count);
    };
    void load();
    const timer = window.setInterval(load, 30000);
    return () => {
      current = false;
      window.clearInterval(timer);
    };
  }, [user?.id]);
  const loggedIn = Boolean(user?.id);
  const profileHref = accountLink(
    loggedIn,
    `/${user?.domain || user?.nickname || 'vincent'}`,
  );
  const currentModule = communityModuleFor(router.pathname);
  const moduleEntries = [...communityModules[currentModule].entries];
  const entries = [
    ...moduleEntries.filter(([href]) => href !== '/news'),
    ...moduleEntries.filter(([href]) => href === '/news'),
  ];
  const nav = hideSidebarEntries
    ? entries.filter(([href]) => href !== '/real-estate' && href !== '/local-service')
    : entries;
  return (
    <aside className={`${styles.sidebar} ${!expanded ? styles.collapsed : ''}`}>
      <nav>
        {nav.map(([href, label, Icon]) => (
          <Link
            href={href}
            key={label}
            aria-label={t(label)}
            title={expanded ? undefined : t(label)}
            className={
              isCommunityEntryActive(router.pathname, href) && router.pathname !== '/demands/create'
                ? styles.active
                : ''
            }
          >
            <Icon size={22} />
            <span>{t(label)}</span>
          </Link>
        ))}
      </nav>
      <div className={styles.sidebarActions}>
        <Link
          aria-label={t('创建帖子')}
          href={currentModule === 'commerce' ? '/demands/create' : '/dock/publications/edit'}
          className={router.pathname === '/demands/create' || router.pathname === '/dock/publications/edit' ? styles.active : undefined}
        >
          <PlusCircle size={22} />
          <span>{t('创建帖子')}</span>
        </Link>
        {currentModule === 'local' && (
          <Link href="/import/xiaohongshu/" aria-label={t('xhsNav')} title={t('xhsNav')}
            className={router.pathname.startsWith('/import/') ? styles.active : undefined}>
            <Tray size={22} />
            <span>{t('xhsNav')}</span>
          </Link>
        )}
      </div>
      {!hideSidebarEntries && (
        <nav className={styles.accountNav}>
          <Link
            aria-label={t('通知')}
            href={accountLink(loggedIn, '/dock/notifications')}
            className={
              router.asPath.startsWith('/dock/notifications') ? styles.active : ''
            }
          >
            <Bell size={22} />
            <span>{t('通知')}</span>
            {unread > 0 && (
              <b className={styles.badge}>{unread > 99 ? '99+' : unread}</b>
            )}
          </Link>
          <Link
            aria-label={t('设置')}
            href={accountLink(loggedIn, '/dock/settings/profile')}
            className={
              router.asPath.startsWith('/dock/settings') ? styles.active : ''
            }
          >
            <Sliders size={22} />
            <span>{t('设置')}</span>
          </Link>
          <Link aria-label={t('个人主页')} href={profileHref}>
            <UserSquare size={22} />
            <span>{t('个人主页')}</span>
          </Link>
        </nav>
      )}
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={expanded}
        onClick={onToggle}
        aria-label={t(expanded ? '折叠侧边栏' : '展开侧边栏')}
      >
        {expanded ? <CaretLeft size={16} /> : <CaretRight size={16} />}
      </button>
    </aside>
  );
}
