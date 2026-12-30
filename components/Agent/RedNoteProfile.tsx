import { useState } from 'react';
import Head from 'next/head';
import { useTranslation } from 'next-i18next';
import { useChronologicalPosts } from '@/hooks/useChronologicalPosts';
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
  const { posts, loading, failed, retry, more } = useChronologicalPosts(
    true,
    author.domain,
    Number(author.id),
  );
  const state = failed
    ? 'failed'
    : loading && !posts.length
    ? 'loading'
    : 'ready';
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
            {state === 'ready' && !more && filter === k
              ? ' (' + visible.length + ')'
              : ''}
          </PillTab>
        ))}
      </PillTabs>
      {state === 'loading' ? (
        <FeedLoading />
      ) : state === 'failed' ? (
        <FeedError retry={retry} />
      ) : visible.length ? (
        <div className={styles.publicGrid}>
          {visible.map((post) => (
            <PostCard
              from={`/${author.domain}`}
              flat
              key={post.id}
              post={post}
            />
          ))}
        </div>
      ) : more ? (
        <FeedLoading />
      ) : (
        <EmptyState title={t('xhs.empty')} />
      )}
    </div>
  );
}
