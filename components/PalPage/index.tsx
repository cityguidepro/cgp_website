import Skeleton from '@/components/Skeleton';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import Link from 'next/link';
import { useState } from 'react';

import { useTranslation } from 'next-i18next';
import {
  CalendarBlank,
  Coffee,
  FilmSlate,
  MapPin,
  Mountains,
  SoccerBall,
  Users,
} from '@phosphor-icons/react';

import { PillTab, PillTabs } from '@/components/PillTabs';

import { palActivities } from '@/utils/demo-listings';
import { PAL_THEMES, type PalTheme } from '@/utils/content-taxonomy';
import ArticleActions from '@/components/ArticleActions';
import usePublishedPosts from '@/hooks/usePublishedPosts';

import styles from './index.module.scss';
import LegalFooterLinks from '@/components/LegalFooterLinks';
import EmptyState from '@/components/EmptyState';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import ContentTag from '@/components/ContentTag';

type Category = '全部' | PalTheme;

const themeIcons = {
  咖啡: Coffee,
  电影: FilmSlate,
  运动: SoccerBall,
  露营: Mountains,
};
const categories: { label: Category; icon?: typeof Coffee }[] = [
  { label: '全部' },
  ...PAL_THEMES.map((label) => ({ label, icon: themeIcons[label] })),
];

const avatars = [1, 2, 3, 4, 5];

export default function PalPage() {
  const { t } = useTranslation('common');
  const [active, setActive] = useState<Category>('全部');
  const sidebarExpanded = useSidebarExpanded();
  const {
    posts: publishedActivities,
    loading,
    failed,
    retry,
  } = usePublishedPosts('pal', 40);
  const visiblePublished = publishedActivities.filter(
    (activity) => active === '全部' || activity.primaryCategory === active,
  );
  const visibleActivities = (DEMO_CONTENT_ENABLED ? palActivities : []).filter(
    (activity) => active === '全部' || activity.category === active,
  );

  return (
    <div className={styles.shell}>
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
          {loading && !publishedActivities.length && !DEMO_CONTENT_ENABLED && (
            <div role="status" aria-label={t('正在加载帖子')}>
              <Skeleton height={120} />
            </div>
          )}
          {failed && !DEMO_CONTENT_ENABLED && (
            <div role="alert">
              {t('加载失败')}{' '}
              <button type="button" onClick={retry}>
                {t('重试')}
              </button>
            </div>
          )}
          {!loading &&
            (!failed || DEMO_CONTENT_ENABLED) &&
            visiblePublished.length === 0 &&
            visibleActivities.length === 0 && (
              <EmptyState
                title="暂时没有找搭子信息"
                description="换一个主题看看，或发布你的第一条邀请。"
                actionLabel="发布找搭子"
                actionHref="/dock/publications/edit"
              />
            )}
          {visiblePublished.map((activity) => (
            <article className={styles.card} key={`published-${activity.id}`}>
              <Link
                href={`/post/${activity.id}`}
                className={styles.cardContent}
              >
                <ContentTag className={styles.categoryTag}>
                  {activity.primaryCategory || t('找搭子')}
                </ContentTag>
                <h2>{activity.title}</h2>
                <div className={styles.authorRow}>
                  <img
                    loading="lazy"
                    decoding="async"
                    src={activity.authorAvatar || '/placeholder.svg'}
                    alt=""
                  />
                  <span>
                    <strong>{activity.authorName || t('用户')}</strong>
                    {t('刚刚发布')}
                  </span>
                </div>
                <p>{activity.description}</p>
                <div className={styles.infoBox}>
                  <span>
                    <CalendarBlank size={16} />
                    {t('刚刚发布')}
                  </span>
                  <span>
                    <MapPin size={16} />
                    {activity.primaryCategory || t('找搭子')}
                  </span>
                </div>
              </Link>
              <div className={styles.people}>
                <Link
                  href={`/${activity.authorDomain || 'user'}`}
                  aria-label="查看发布者主页"
                >
                  <img
                    loading="lazy"
                    decoding="async"
                    src={activity.authorAvatar || '/placeholder.svg'}
                    alt={activity.authorName || '发布者'}
                  />
                </Link>
              </div>
              <ArticleActions
                articleId={Number(activity.id)}
                authorId={activity.authorId}
                contentKey={activity.id}
                compact
                showBlock={false}
              />
            </article>
          ))}
          {visibleActivities.map((activity) => (
            <article className={styles.card} key={activity.title}>
              <Link href={`/pal/${activity.id}`} className={styles.cardContent}>
                <ContentTag className={styles.categoryTag}>
                  {t(activity.category)}
                </ContentTag>
                <h2>{activity.title}</h2>
                <div className={styles.authorRow}>
                  <img
                    src={
                      activity.authorDomain === 'alex'
                        ? '/figma/pal/avatar-2.png'
                        : '/figma/pal/avatar-1.png'
                    }
                    alt=""
                  />
                  <span>
                    <strong>{activity.authorName}</strong>
                    {t('1小时前')}
                  </span>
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
                    <img
                      loading="lazy"
                      decoding="async"
                      src={`/figma/pal/avatar-${avatar}.png`}
                      alt="参与者"
                    />
                  </Link>
                ))}
                <span>
                  <Users size={17} />
                </span>
              </div>
              <ArticleActions
                contentKey={activity.id}
                compact
                showBlock={false}
              />
            </article>
          ))}
        </div>
        <LegalFooterLinks />
      </main>
    </div>
  );
}
