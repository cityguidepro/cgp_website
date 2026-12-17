import { useState } from 'react';
import Head from 'next/head';
import type { GetServerSideProps } from 'next';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { PillTab, PillTabs } from '@/components/PillTabs';
import usePostTopics from '@/hooks/usePostTopics';
import usePublishedPosts from '@/hooks/usePublishedPosts';
import DockLayout from '@/components/Dock/Layout';
import { AdColumns } from '@/components/News/AdRail';
import NewsCard from '@/components/News/Card';
import EmptyState from '@/components/EmptyState';
import Skeleton, { SlowLoad } from '@/components/Skeleton';
import { demoPosts } from '@/utils/demo-posts';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import feed from '@/components/LoggedInHome/index.module.scss';
import styles from '@/components/News/index.module.scss';

const sampleTopics: Record<string, string> = {
  'ontario-reopening-video': 'local-news',
  'metro-weekend-guide': 'events',
  'school-neighbourhood': 'community-life',
};

export default function News() {
  const { t } = useTranslation('common');
  const topics = usePostTopics();
  const [active, setActive] = useState(0);
  const selected = topics.find((topic) => topic.id === active);
  const { posts, loading, failed, retry } = usePublishedPosts(
    'feed',
    30,
    selected?.id,
  );
  const items = posts.filter((post) =>
    selected
      ? Number(post.topicId) === Number(selected.id)
      : topics.some((topic) => Number(topic.id) === Number(post.topicId)),
  );
  const samples =
    DEMO_CONTENT_ENABLED && !items.length
      ? demoPosts.filter(
          (p) =>
            sampleTopics[p.id] &&
            (!selected || sampleTopics[p.id] === selected.topic_key),
        )
      : [];
  return (
    <DockLayout>
      <Head>
        <title>{t('新闻')} · CityGuidePro</title>
      </Head>
      <div className="community-content">
        <div className={styles.topics}>
          <PillTabs variant="underline" label={t('主题')}>
            <PillTab active={!selected} onClick={() => setActive(0)}>
              {t('全部')}
            </PillTab>
            {topics.map((topic) => (
              <PillTab
                key={topic.id}
                active={selected?.id === topic.id}
                onClick={() => setActive(topic.id)}
              >
                {topic.cate_name}
              </PillTab>
            ))}
          </PillTabs>
        </div>
        <AdColumns page="news">
          <div className={feed.followFeed} aria-busy={loading}>
            {failed && !items.length ? (
              <div role="alert">
                {t('加载失败')}{' '}
                <button className={styles.source} onClick={retry}>
                  {t('重试')}
                </button>
              </div>
            ) : loading && !items.length ? (
              <SlowLoad>
                <Skeleton height={176} radius={12} />
              </SlowLoad>
            ) : items.length ? (
              items.map((post) => <NewsCard post={post} key={post.id} />)
            ) : samples.length ? (
              samples.map((post) => (
                <NewsCard post={post} key={post.id} sample />
              ))
            ) : (
              <EmptyState title={t('暂无新闻')} />
            )}
          </div>
        </AdColumns>
      </div>
    </DockLayout>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
