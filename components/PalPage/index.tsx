import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';
import { useTranslation } from 'next-i18next';
import {
  Bell,
  BookOpen,
  Buildings,
  CalendarBlank,
  CaretLeft,
  CaretRight,
  Coffee,
  FilmSlate,
  GameController,
  HouseLine,
  MapPin,
  Mountains,
  PlusCircle,
  ShoppingBag,
  Sliders,
  SoccerBall,
  UserSquare,
  Users,
  Wrench,
} from '@phosphor-icons/react';
import Logo from '@/components/Logo';
import TopbarActions from '@/components/TopbarActions';
import { PillTab, PillTabs } from '@/components/PillTabs';
import { userAtom } from '@/utils/store';
import { palActivities } from '@/utils/demo-listings';
import { PAL_THEMES, type PalTheme } from '@/utils/content-taxonomy';
import ArticleActions from '@/components/ArticleActions';
import { article } from '@api';
import { articleToDemoPost } from '@/utils/article-post';
import type { DemoPost } from '@/utils/demo-posts';
import styles from './index.module.scss';
import LegalFooterLinks from '@/components/LegalFooterLinks';
import EmptyState from '@/components/EmptyState';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import ContentTag from '@/components/ContentTag';
import { accountLink } from '@/utils/account-navigation';

type Category = '全部' | PalTheme;

const themeIcons = { 咖啡: Coffee, 电影: FilmSlate, 运动: SoccerBall, 露营: Mountains };
const categories: { label: Category; icon?: typeof Coffee }[] = [
  { label: '全部' },
  ...PAL_THEMES.map((label) => ({ label, icon: themeIcons[label] })),
];

const avatars = [1, 2, 3, 4, 5];

export default function PalPage() {
  const user = useAtomValue(userAtom);
  const { t } = useTranslation('common');
  const [active, setActive] = useState<Category>('全部');
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [publishedActivities, setPublishedActivities] = useState<DemoPost[]>([]);
  const loggedIn = Boolean(user?.id);
  useEffect(() => {
    article.getArticleList({ limit: 40, content_kind: 'pal' })
      .then((response) => {
        if (response.code === 0) setPublishedActivities(response.data.article_list.map(articleToDemoPost));
      })
      .catch(() => setPublishedActivities([]));
  }, []);
  const visiblePublished = publishedActivities.filter(
    (activity) => active === '全部' || activity.primaryCategory === active,
  );
  const visibleActivities = (DEMO_CONTENT_ENABLED ? palActivities : []).filter(
    (activity) => active === '全部' || activity.category === active,
  );

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <Link href="/explore">
          <Logo size={30} withTitle color="#173c3d" />
        </Link>
        <TopbarActions />
      </header>

      <aside
        className={`${styles.sidebar} ${
          !sidebarExpanded ? styles.sidebarCollapsed : ''
        }`}
      >
        <nav>
          <Link href="/explore">
            <HouseLine size={22} />
            {t('首页')}
          </Link>
          <Link href="/pal" className={styles.active}>
            <GameController size={22} />
            {t('找搭子')}
          </Link>
          <Link href="/market">
            <ShoppingBag size={22} />
            {t('二手好物')}
          </Link>
          <Link href="/real-estate">
            <Buildings size={22} />
            {t('地产')}
          </Link>
          <Link href="/local-service">
            <Wrench size={22} />
            {t('本地服务')}
          </Link>
          <Link href="/docs"><BookOpen size={22} />{t('文档')}</Link>
        </nav>
        <Link href="/dock/publications/edit" className={styles.create}>
          <PlusCircle size={22} />
          {t('创建帖子')}
        </Link>
        <nav className={styles.accountNav}>
          <Link href={accountLink(loggedIn, '/dock/notifications')}>
            <Bell size={22} />
            {t('通知')}
          </Link>
          <Link href={accountLink(loggedIn, '/dock/settings/profile')}>
            <Sliders size={22} />
            {t('设置')}
          </Link>
          <Link href={accountLink(loggedIn, `/${user?.domain || user?.nickname || 'vincent'}`)}>
            <UserSquare size={22} />
            {t('个人主页')}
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

      <main
        className={`${styles.main} ${
          !sidebarExpanded ? styles.mainCollapsed : ''
        }`}
      >
        <div className={styles.filters}>
          <PillTabs label="找搭子分类">
          {categories.map(({ label, icon: Icon }) => (
            <PillTab
              key={label}
              active={active === label}
              variant="soft"
              onClick={() => setActive(label)}
              icon={Icon ? <Icon size={17} weight="fill" /> : undefined}
            >
              {t(label)}
            </PillTab>
          ))}
          </PillTabs>
        </div>

        <div className={styles.list}>
          {visiblePublished.length === 0 && visibleActivities.length === 0 && <EmptyState title="暂时没有找搭子信息" description="换一个主题看看，或发布你的第一条邀请。" actionLabel="发布找搭子" actionHref="/dock/publications/edit" />}
          {visiblePublished.map((activity) => (
            <article className={styles.card} key={`published-${activity.id}`}>
              <Link href={`/post/${activity.id}`} className={styles.cardContent}>
                <ContentTag className={styles.categoryTag}>
                  {activity.primaryCategory || t('找搭子')}
                </ContentTag>
                <h2>{activity.title}</h2>
                <div className={styles.authorRow}>
                  <img src={activity.authorAvatar || '/placeholder.svg'} alt="" />
                  <span><strong>{activity.authorName || t('用户')}</strong>{t('刚刚发布')}</span>
                </div>
                <p>{activity.description}</p>
                <div className={styles.infoBox}>
                  <span><CalendarBlank size={16} />{t('刚刚发布')}</span>
                  <span><MapPin size={16} />{activity.primaryCategory || t('找搭子')}</span>
                </div>
              </Link>
              <div className={styles.people}>
                <Link href={`/${activity.authorDomain || 'user'}`} aria-label="查看发布者主页">
                  <img src={activity.authorAvatar || '/placeholder.svg'} alt={activity.authorName || '发布者'} />
                </Link>
              </div>
              <ArticleActions articleId={Number(activity.id)} authorId={activity.authorId} contentKey={activity.id} compact showBlock={false} />
            </article>
          ))}
          {visibleActivities.map((activity) => (
            <article className={styles.card} key={activity.title}>
              <Link href={`/pal/${activity.id}`} className={styles.cardContent}>
                <ContentTag className={styles.categoryTag}>{t(activity.category)}</ContentTag>
                <h2>{activity.title}</h2>
                <div className={styles.authorRow}>
                  <img
                    src={activity.authorDomain === 'alex' ? '/figma/pal/avatar-2.png' : '/figma/pal/avatar-1.png'}
                    alt=""
                  />
                  <span><strong>{activity.authorName}</strong>{t('1小时前')}</span>
                </div>
                <p>{activity.description}</p>
                <div className={styles.infoBox}>
                  <span>
                    <CalendarBlank size={16} />
                    {activity.date}
                  </span>
                  <span>
                    <MapPin size={16} />
                    {activity.location}
                  </span>
                </div>
              </Link>
              <div className={styles.people}>
                {avatars.map((avatar) => (
                  <Link
                    href={
                      avatar === 1
                        ? `/${activity.authorDomain}`
                        : `/member-${avatar}`
                    }
                    key={avatar}
                    aria-label={`查看参与者 ${avatar} 的主页`}
                  >
                    <img src={`/figma/pal/avatar-${avatar}.png`} alt="参与者" />
                  </Link>
                ))}
                <span>
                  <Users size={17} />
                </span>
              </div>
              <ArticleActions contentKey={activity.id} compact showBlock={false} />
            </article>
          ))}
        </div>
        <LegalFooterLinks />
      </main>
    </div>
  );
}
