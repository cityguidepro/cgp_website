import { AdColumns } from '@/components/News/AdRail';
import { FeedLoading, FeedError } from '@/components/FeedFeedback';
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
} from '@/components/icons';

import { PillTab, PillTabs } from '@/components/PillTabs';

import { palActivities } from '@/utils/demo-listings';
import { DEMAND_THEMES, PAL_THEMES, type DemandTheme, type PalTheme } from '@/utils/content-taxonomy';
import ArticleActions from '@/components/ArticleActions';
import usePublishedPosts from '@/hooks/usePublishedPosts';

import styles from './index.module.scss';
import EmptyState from '@/components/EmptyState';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import ContentTag from '@/components/ContentTag';

type Category = '全部' | PalTheme | DemandTheme;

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

const demandCategories: typeof categories = [
  { label: '全部' },
  ...DEMAND_THEMES.map((label) => ({ label })),
];

const avatars = [1, 2, 3, 4, 5];

export function PalActivityCard({
  activity,
}: {
  activity: (typeof palActivities)[number];
}) {
  const { t } = useTranslation('common');
  return (
    <article className={styles.card}>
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
      </Link>
      <div className={styles.activityMeta}>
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
        <div className={styles.people}>
          {avatars.map((avatar) => (
            <Link
              href={
                avatar === 1 ? `/${activity.authorDomain}` : `/member-${avatar}`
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
      </div>
      <ArticleActions contentKey={activity.id} compact showBlock={false} />
    </article>
  );
}

export default function PalPage({ channel = 'pal' }: { channel?: 'pal' | 'demand' }) {
  const demand = channel === 'demand';
  const showDemos = !demand && DEMO_CONTENT_ENABLED;
  const { t } = useTranslation('common');
  const [active, setActive] = useState<Category>('全部');
  const sidebarExpanded = useSidebarExpanded();
  const {
    posts: publishedActivities,
    loading,
    failed,
    retry,
  } = usePublishedPosts(channel, 40);
  const visiblePublished = publishedActivities.filter(
    (activity) => active === '全部' || activity.primaryCategory === active,
  );
  const visibleActivities = (showDemos ? palActivities : []).filter(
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
          <PillTabs label={t(demand ? "需求分类" : "找搭子分类")}>
            {(demand ? demandCategories : categories).map(({ label, icon: Icon }) => (
              <PillTab
                key={label}
                active={active === label}
                variant="soft"
                onClick={() => setActive(label)}
                icon={Icon ? <Icon size={22} aria-hidden="true" /> : undefined}
              >
                {t(label)}
              </PillTab>
            ))}
          </PillTabs>
        </div>

        <AdColumns page="pal">
        <div className={styles.list}>
          {loading && !publishedActivities.length && !showDemos && (
            <FeedLoading />
          )}
          {failed && !showDemos && (
            <FeedError retry={retry} />
          )}
          {!loading &&
            (!failed || showDemos) &&
            visiblePublished.length === 0 &&
            visibleActivities.length === 0 && (
              <EmptyState
                title={t(demand ? '暂时没有需求帖子' : '暂时没有找搭子信息')}
                description={t(demand ? '换一个分类看看，或发布一条跨境电商需求。' : '换一个主题看看，或发布你的第一条邀请。')}
                actionLabel={t(demand ? '发布需求' : '发布找搭子')}
                actionHref={demand ? '/demands/create' : '/dock/publications/edit'}
              />
            )}
          {visiblePublished.map((activity) => (
            <article className={styles.card} key={`published-${activity.id}`}>
              <Link
                href={`/post/${activity.id}`}
                className={styles.cardContent}
              >
                <ContentTag className={styles.categoryTag}>
                  {activity.primaryCategory ? t(activity.primaryCategory) : t(demand ? '发需求' : '找搭子')}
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
                    {activity.createTime ? (
                      <time>
                        {new Date(
                          activity.createTime * 1000,
                        ).toLocaleDateString()}
                      </time>
                    ) : null}
                  </span>
                </div>
                <p>{activity.description}</p>
              </Link>
              <div className={styles.people}>
                <Link
                  href={`/${activity.authorDomain || 'user'}`}
                  aria-label={t('查看发布者主页')}
                >
                  <img
                    loading="lazy"
                    decoding="async"
                    src={activity.authorAvatar || '/placeholder.svg'}
                    alt={activity.authorName || t('用户')}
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
            <PalActivityCard key={activity.id} activity={activity} />
          ))}
        </div>
        </AdColumns>
      </main>
    </div>
  );
}
