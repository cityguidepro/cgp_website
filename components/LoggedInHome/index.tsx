import { useSidebarExpanded } from '@/components/Dock/Layout';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { useTranslation } from 'next-i18next';

import { DemoPost, demoPostColumns, demoPosts } from '@/utils/demo-posts';
import { getLocalPosts } from '@/utils/local-posts';
import usePublishedPosts from '@/hooks/usePublishedPosts';

import styles from './index.module.scss';
import ContentTag from '@/components/ContentTag';
import { PillTab, PillTabs } from '@/components/PillTabs';
import LegalFooterLinks from '@/components/LegalFooterLinks';
import EmptyState from '@/components/EmptyState';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import ArticleActions from '@/components/ArticleActions';
import Skeleton from '@/components/Skeleton';

function PostCard({ post }: { post: DemoPost }) {
  const { t } = useTranslation('common');
  const authorDomain = post.authorDomain || 'kathleen';
  const authorName = post.authorName || 'Kathleen';
  const authorAvatar = post.authorAvatar || '/placeholder.svg';
  return (
    <article className={styles.card}>
      <Link href={`/post/${post.id}`} className={styles.cardContent}>
        {post.image && (
          <div className={styles.cover}>
            {post.mediaType === 'video' ? (
              <video src={post.image} muted playsInline preload="metadata" />
            ) : (
              <img loading="lazy" decoding="async" src={post.image} alt="" />
            )}
            {DEMO_CONTENT_ENABLED &&
              !post.createTime &&
              post.type === 'video' && (
                <span className={styles.duration}>06:36</span>
              )}
            {post.type === 'gallery' && (
              <span className={styles.pagination}>● ○ ○</span>
            )}
          </div>
        )}
        <h2>{post.title}</h2>
        <p className={styles.description}>{post.description}</p>
        <ContentTag className={styles.tag}>{post.tag}</ContentTag>
      </Link>
      <div className={styles.author}>
        <Link href={`/${authorDomain}`} className={styles.authorProfile}>
          <img
            loading="lazy"
            decoding="async"
            src={authorAvatar}
            alt={authorName}
          />
          <strong>{authorName}</strong>
        </Link>
        {post.createTime ? (
          <time>{new Date(post.createTime * 1000).toLocaleDateString()}</time>
        ) : DEMO_CONTENT_ENABLED ? (
          <span>{t('1小时前')}</span>
        ) : null}
        <ArticleActions
          articleId={/^[0-9]+$/.test(post.id) ? Number(post.id) : undefined}
          authorId={post.authorId}
          contentKey={post.id}
          compact
          mode="author"
        />
      </div>
      <ArticleActions
        articleId={/^[0-9]+$/.test(post.id) ? Number(post.id) : undefined}
        authorId={post.authorId}
        contentKey={post.id}
        compact
      />
    </article>
  );
}

function FollowCard({ post }: { post: DemoPost }) {
  const { t } = useTranslation('common');
  const authorDomain = post.authorDomain || 'kathleen';
  const authorName = post.authorName || 'Kathleen';
  const authorAvatar = post.authorAvatar || '/placeholder.svg';

  return (
    <article className={styles.followCard}>
      <div className={styles.followAuthor}>
        <Link href={`/${authorDomain}`}>
          <img
            loading="lazy"
            decoding="async"
            src={authorAvatar}
            alt={authorName}
          />
        </Link>
        <div>
          <Link href={`/${authorDomain}`}>
            <strong>{authorName}</strong>
          </Link>
          {post.createTime ? (
            <time>{new Date(post.createTime * 1000).toLocaleDateString()}</time>
          ) : DEMO_CONTENT_ENABLED ? (
            <span>{t('1小时前')}</span>
          ) : null}
        </div>
        <ArticleActions
          articleId={/^[0-9]+$/.test(post.id) ? Number(post.id) : undefined}
          authorId={post.authorId}
          contentKey={post.id}
          compact
          mode="author"
        />
      </div>

      <Link href={`/post/${post.id}`} className={styles.followContent}>
        {post.image && (
          <div className={styles.followCover}>
            {post.mediaType === 'video' ? (
              <video src={post.image} muted playsInline preload="metadata" />
            ) : (
              <img loading="lazy" decoding="async" src={post.image} alt="" />
            )}
            {DEMO_CONTENT_ENABLED &&
              !post.createTime &&
              post.type === 'video' && (
                <span className={styles.duration}>06:36</span>
              )}
          </div>
        )}
        <h2>{post.title}</h2>
        <p>{post.description}</p>
        <ContentTag className={styles.tag}>{post.tag}</ContentTag>
      </Link>

      <ArticleActions
        articleId={/^[0-9]+$/.test(post.id) ? Number(post.id) : undefined}
        authorId={post.authorId}
        contentKey={post.id}
      />
    </article>
  );
}

export default function LoggedInHome() {
  const { t } = useTranslation('common');
  const [activeFeed, setActiveFeed] = useState<'follow' | 'discover'>(
    'discover',
  );
  const [localPosts, setLocalPosts] = useState<DemoPost[]>([]);
  const {
    posts: serverPosts,
    loading: isFeedLoading,
    failed,
    retry,
  } = usePublishedPosts('post', 24);
  const sidebarExpanded = useSidebarExpanded();

  useEffect(() => {
    if (DEMO_CONTENT_ENABLED) setLocalPosts(getLocalPosts());
  }, []);

  const discoverColumns = useMemo(() => {
    const columns = demoPostColumns.map((): DemoPost[] => []);
    [...serverPosts, ...localPosts].forEach((post, index) => {
      columns[index % columns.length].push(post);
    });
    if (DEMO_CONTENT_ENABLED) {
      columns.forEach((column, index) =>
        column.push(...demoPostColumns[index]),
      );
    }
    return columns;
  }, [serverPosts, localPosts]);
  const followPosts = [
    ...serverPosts,
    ...(DEMO_CONTENT_ENABLED
      ? [...localPosts, demoPosts[2], demoPosts[0], demoPosts[1], demoPosts[6]]
      : []),
  ];

  return (
    <div className={styles.shell}>
      <main
        className={`${styles.content} ${
          !sidebarExpanded ? styles.contentCollapsed : ''
        }`}
      >
        <PillTabs label={t('信息流切换')}>
          <PillTab
            active={activeFeed === 'follow'}
            onClick={() => setActiveFeed('follow')}
          >
            {t('关注')}
          </PillTab>
          <PillTab
            active={activeFeed === 'discover'}
            onClick={() => setActiveFeed('discover')}
          >
            {t('发现')}
          </PillTab>
        </PillTabs>

        <div className={styles.feedContent}>
          {failed && !DEMO_CONTENT_ENABLED ? (
            <div role="alert">
              {t('加载失败')}{' '}
              <button type="button" onClick={retry}>
                {t('重试')}
              </button>
            </div>
          ) : isFeedLoading && !serverPosts.length && !DEMO_CONTENT_ENABLED ? (
            <div className={styles.feedSkeleton} aria-label={t('正在加载帖子')}>
              {Array.from({ length: 8 }).map((_, index) => (
                <div className={styles.skeletonCard} key={index}>
                  <Skeleton width="100%" height={150} radius={8} />
                  <Skeleton width="76%" />
                  <Skeleton width="94%" />
                  <Skeleton width="42%" />
                </div>
              ))}
            </div>
          ) : activeFeed === 'discover' ? (
            discoverColumns.every((column) => column.length === 0) ? (
              <EmptyState
                title={t('暂时没有帖子')}
                description={t('成为第一个分享本地生活的人。')}
                actionLabel={t('创建帖子')}
                actionHref="/dock/publications/edit"
              />
            ) : (
              <div className={styles.feed}>
                {discoverColumns.map((column, columnIndex) => (
                  <div className={styles.column} key={columnIndex}>
                    {column.map((post) => (
                      <PostCard post={post} key={post.id} />
                    ))}
                  </div>
                ))}
              </div>
            )
          ) : followPosts.length === 0 ? (
            <EmptyState
              title={t('关注列表还是空的')}
              description={t('关注感兴趣的用户后，他们的新内容会出现在这里。')}
              actionLabel={t('去发现')}
              actionHref="/explore"
            />
          ) : (
            <div className={styles.followFeed}>
              {followPosts.map((post) => (
                <FollowCard post={post} key={post.id} />
              ))}
            </div>
          )}
        </div>
        <LegalFooterLinks />
      </main>
    </div>
  );
}
