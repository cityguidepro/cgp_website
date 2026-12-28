import DockLayout from '@/components/Dock/Layout';
import { redNoteId } from '@/utils/rednote';
import { useRouter } from 'next/router';
import TopbarSurface from '@/components/TopbarActions/TopbarSurface';
import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import {
  Bell,
  BookOpen,
  Buildings,
  CaretLeft,
  CaretRight,
  GameController,
  HouseLine,
  PlusCircle,
  ShoppingBag,
  Sliders,
  UserSquare,
  Wrench,
} from '@/components/icons';
import PageContent from '@/components/PageContent';
import Agent from '@/components/Agent';
import CommunityTopbarStart from '@/components/TopbarActions/CommunityTopbarStart';
import TopbarActions from '@/components/TopbarActions';
import { userAtom } from '@/utils/store';
import { accountLink } from '@/utils/account-navigation';
import styles from './index.module.scss';

type Props = {};

export default function User() {
  const { t } = useTranslation('common');
  const currentUser = useAtomValue(userAtom);
  const loggedIn = Boolean(currentUser?.id);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const { query } = useRouter();
  if (redNoteId(String(query.user))) return <DockLayout><Agent key={String(query.user)} /></DockLayout>;
  return (
    <div className={styles.page}>
      <TopbarSurface className={styles.topbar}>
        <CommunityTopbarStart />
        <TopbarActions />
      </TopbarSurface>
      <aside
        className={`${styles.sidebar} ${
          !sidebarExpanded ? styles.sidebarCollapsed : ''
        }`}
      >
        <nav>
          <Link href="/explore">
            <HouseLine size={22} />
            <span>{t('首页')}</span>
          </Link>
          <Link href="/pal"><GameController size={22}/><span>{t('找搭子')}</span></Link>
          <Link href="/market"><ShoppingBag size={22}/><span>{t('二手好物')}</span></Link>
          <Link href="/real-estate"><Buildings size={22}/><span>{t('地产')}</span></Link>
          <Link href="/local-service"><Wrench size={22}/><span>{t('本地服务')}</span></Link>
          <Link href="/docs"><BookOpen size={22}/><span>{t('文档')}</span></Link>
        </nav>
        <Link href="/dock/publications/edit" className={styles.create}>
          <PlusCircle size={22} />
          <span>{t('创建帖子')}</span>
        </Link>
        <nav className={styles.accountNav}>
          <Link href={accountLink(loggedIn, '/dock/notifications')}>
            <Bell size={22} />
            <span>{t('通知')}</span>
          </Link>
          <Link href={accountLink(loggedIn, '/dock/settings/profile')}>
            <Sliders size={22} />
            <span>{t('设置')}</span>
          </Link>
          <Link href={accountLink(loggedIn, `/${currentUser?.domain || currentUser?.nickname || 'vincent'}`)} className={styles.active}>
            <UserSquare size={22} />
            <span>{t('个人主页')}</span>
          </Link>
        </nav>
        <button
          type="button"
          className={styles.sidebarToggle}
          onClick={() => setSidebarExpanded((value) => !value)}
          aria-label={sidebarExpanded ? '折叠侧边栏' : '展开侧边栏'}
        >
          {sidebarExpanded ? <CaretLeft size={16} /> : <CaretRight size={16} />}
        </button>
      </aside>
      <div
        className={`${styles.content} ${
          !sidebarExpanded ? styles.contentCollapsed : ''
        }`}
      >
        <PageContent>
          <Agent />
        </PageContent>
      </div>
    </div>
  );
}

// This gets called on every request
export const getServerSideProps: GetServerSideProps<Props> = async ({
  locale,
}) => ({
  props: {
    ...(await serverSideTranslations(locale ?? 'en', ['common'])),
  },
});
