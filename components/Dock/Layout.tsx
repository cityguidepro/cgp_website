import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAtomValue } from 'jotai';
import { useTranslation } from 'next-i18next';
import { Bell, BookOpen, Buildings, CaretLeft, CaretRight, GameController, HouseLine, PlusCircle, ShoppingBag, Sliders, UserSquare, Wrench } from '@phosphor-icons/react';
import Logo from '@/components/Logo';
import TopbarActions from '@/components/TopbarActions';
import { userAtom } from '@/utils/store';
import styles from './layout.module.scss';
import LegalFooterLinks from '@/components/LegalFooterLinks';
import { notifications } from '@api';
import { accountLink } from '@/utils/account-navigation';

type Props = { children?: React.ReactNode; size?: number };

export default function DockLayout({ children }: Props) {
  const router = useRouter();
  const { t } = useTranslation('common');
  const user = useAtomValue(userAtom);
  const [expanded, setExpanded] = useState(true);
  const [unread, setUnread] = useState(0);
  useEffect(() => { const load=()=>notifications.unread().then(r=>r.code===0&&setUnread(r.data.unread_count)).catch(()=>undefined);load();const timer=window.setInterval(load,30000);return()=>window.clearInterval(timer); }, []);
  const loggedIn = Boolean(user?.id);
  const profileHref = accountLink(loggedIn, `/${user?.domain || user?.nickname || 'vincent'}`);
  const nav = [
    ['/explore', '首页', HouseLine],
    ['/pal', '找搭子', GameController],
    ['/market', '二手好物', ShoppingBag],
    ['/real-estate', '地产', Buildings],
    ['/local-service', '本地服务', Wrench],
    ['/docs', '文档', BookOpen],
  ] as const;
  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <Link href="/explore"><Logo size={30} withTitle color="#173c3d" /></Link>
        <TopbarActions />
      </header>
      <aside className={`${styles.sidebar} ${!expanded ? styles.collapsed : ''}`}>
        <nav>{nav.map(([href, label, Icon]) => (
          <Link href={href} key={label} className={router.asPath.startsWith(href) ? styles.active : ''}>
            <Icon size={22} /><span>{t(label)}</span>
          </Link>
        ))}</nav>
        <Link href="/dock/publications/edit" className={styles.create}><PlusCircle size={22} /><span>{t('创建帖子')}</span></Link>
        <nav className={styles.accountNav}>
          <Link href={accountLink(loggedIn, '/dock/notifications')} className={router.asPath.startsWith('/dock/notifications') ? styles.active : ''}><Bell size={22} /><span>{t('通知')}</span>{unread>0&&<b className={styles.badge}>{unread>99?'99+':unread}</b>}</Link>
          <Link href={accountLink(loggedIn, '/dock/settings/profile')} className={router.asPath.startsWith('/dock/settings') ? styles.active : ''}><Sliders size={22} /><span>{t('设置')}</span></Link>
          <Link href={profileHref}><UserSquare size={22} /><span>{t('个人主页')}</span></Link>
        </nav>
        <button type="button" className={styles.toggle} onClick={() => setExpanded((value) => !value)} aria-label={t(expanded ? '折叠侧边栏' : '展开侧边栏')}>
          {expanded ? <CaretLeft size={16} /> : <CaretRight size={16} />}
        </button>
      </aside>
      <main className={`${styles.main} ${!expanded ? styles.mainCollapsed : ''}`}>{children}<LegalFooterLinks /></main>
    </div>
  );
}
