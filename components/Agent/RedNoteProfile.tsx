import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useTranslation } from 'next-i18next';
import { article } from '@api';
import { articleToDemoPost } from '@/utils/article-post';
import type { DemoPost } from '@/utils/demo-posts';
import { PostCard } from '@/components/LoggedInHome';
import { PillTabs, PillTab } from '@/components/PillTabs';
import { FeedLoading, FeedError } from '@/components/FeedFeedback';
import EmptyState from '@/components/EmptyState';
import ProfileHeader from './ProfileHeader';
import styles from './index.module.scss';

export default function RedNoteProfile({
  author,
  external,
}: {
  author: API.PublicUserInfo;
  external: string;
}) {
  const { t } = useTranslation('common');
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [posts, setPosts] = useState<DemoPost[]>([]);
  const [state, setState] = useState<'loading' | 'failed' | 'ready'>('loading');
  const [revision, retry] = useState(0);
  useEffect(() => {
    let current = true;
    setState('loading');
    article
      .getArticleList({ limit: 50, author_domain: author.domain })
      .then((response) => {
        if (!current) return;
        if (response.code !== 0) {
          setState('failed');
          return;
        }
        setPosts(
          response.data.article_list
            .filter((a) => Number(a.user_id) === Number(author.id))
            .map(articleToDemoPost),
        );
        setState('ready');
      })
      .catch(() => {
        if (current) setState('failed');
      });
    return () => {
      current = false;
    };
  }, [author.id, author.domain, revision]);
  const visible = posts.filter(
    (post) =>
      filter === 'all' || (filter === 'video') === (post.type === 'video'),
  );
  return (
    <div className={styles.profilePage}>
      <Head>
        <title>
          {author.nickname} · {t('xhs.profile')} | CityGuidePro
        </title>
      </Head>
      <ProfileHeader
        author={author}
        source={`${t('xhs.external')} · ${t('xhs.source')}`}
        actions={
          <a
            href={'https://www.xiaohongshu.com/user/profile/' + external}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('xhs.original')} ↗
          </a>
        }
      />
      <PillTabs label={t('个人主页内容')}>
        {(['all', 'image', 'video'] as const).map((k) => (
          <PillTab key={k} active={filter === k} onClick={() => setFilter(k)}>
            {t('xhs.' + k)}
            {state === 'ready' && filter === k
              ? ' (' + visible.length + ')'
              : ''}
          </PillTab>
        ))}
      </PillTabs>
      {state === 'loading' ? (
        <FeedLoading />
      ) : state === 'failed' ? (
        <FeedError retry={() => retry((n) => n + 1)} />
      ) : visible.length ? (
        <div className={styles.publicGrid}>
          {visible.map((post) => (
            <PostCard flat key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <EmptyState title={t('xhs.empty')} />
      )}
    </div>
  );
}
