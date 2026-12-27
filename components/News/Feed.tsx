import { FeedError } from '@/components/FeedFeedback';
import { useState } from 'react';
import Head from 'next/head';

import { useTranslation } from 'next-i18next';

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

function Columns({children, commerce}:{children:React.ReactNode;commerce:boolean}) {
  return commerce ? <div className={'community-content ' + styles.newsPage}>{children}</div> : <AdColumns page="news">{children}</AdColumns>;
}

export function NewsFeed({section}:{section:'local'|'commerce'}) {
  const commerce = section === 'commerce';
  const { t } = useTranslation('common');
  const topics = usePostTopics(section);
  const [active, setActive] = useState(0);
  const selected = topics.find((topic) => topic.id === active);
  const { posts, loading, failed, retry } = usePublishedPosts(
    commerce ? 'feed' : 'news',
    30,
    selected?.id,
    '',
    section,
  );
  const items = posts.filter((post) =>
    selected
      ? Number(post.topicId) === Number(selected.id)
      : commerce || !!post.rssSource || !topics.length || topics.some((topic) => Number(topic.id) === Number(post.topicId)),
  );
  const samples =
    !commerce && (DEMO_CONTENT_ENABLED || (failed && process.env.NODE_ENV === "development")) && !items.length
      ? demoPosts.filter(
          (p) =>
            sampleTopics[p.id] &&
            (!selected || sampleTopics[p.id] === selected.topic_key),
        )
      : [];
  return (
    <DockLayout>
      <Head>
        <title>{t(commerce ? '跨境电商资讯' : '新闻') + ' · CityGuidePro'}</title>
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
        <Columns commerce={commerce}>
          <div className={feed.followFeed + ' ' + styles.newsList} aria-busy={loading}>
            {failed && !items.length ? (
              <FeedError
                retry={retry}
                className={styles.source}
                message={samples.length ? t('新闻接口暂不可用，以下为本地示例。') : undefined}
              />
            ) : null}
            {loading && !items.length ? (
              <SlowLoad>
                <Skeleton height={176} radius={12} />
              </SlowLoad>
            ) : items.length ? (
              items.map((post) => <NewsCard post={post} key={post.id} from={commerce ? '/commerce-news' : '/news'} />)
            ) : samples.length ? (
              samples.map((post) => (
                <NewsCard post={post} key={post.id} sample />
              ))
            ) : (
              failed ? null : <EmptyState title={t(commerce ? '暂无跨境电商资讯' : '暂无新闻')} />
            )}
          </div>
        </Columns>
      </div>
    </DockLayout>
  );
}

