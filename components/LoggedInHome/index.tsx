import CampingHighlights from '@/components/CampingGuide/Highlights';
import { AdColumns } from '@/components/News/AdRail';
import { CommunityHighlights, GuideHighlights, Highlights, LocalLinks, Recommendations, SkiHighlights, SkiServiceLinks, useGuideHighlights } from './Highlights';
import { useRouter } from 'next/router';
import { FeedError } from '@/components/FeedFeedback';
import { communityModules } from '@/utils/community-navigation';
import channels from '@/styles/channels.module.scss';
import { redNoteId } from '@/utils/rednote';
import OfficialBadge from '@/components/OfficialBadge';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import Link from 'next/link';
import { useChannels } from "@/components/Dock/BottomNav";
import { useEffect, useMemo, useRef, useState } from 'react';

import { useTranslation } from 'next-i18next';

import {
  DemoPost,
  demoPostColumns,
  demoPosts,
  postAuthor,
} from '@/utils/demo-posts';
import { getLocalPosts } from '@/utils/local-posts';
import { useChronologicalPosts } from '@/hooks/useChronologicalPosts';
import { Button } from '@/shared/cgp/Button';
import usePublishedPosts from '@/hooks/usePublishedPosts';

import styles from './index.module.scss';
import ContentTag from '@/components/ContentTag';
import { PillTab, PillTabs } from '@/components/PillTabs';
import EmptyState from '@/components/EmptyState';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import ArticleActions from '@/components/ArticleActions';
import Skeleton, { SlowLoad } from '@/components/Skeleton';

export function PostCard({
  post,
  from,
  flat = false,
}: {
  post: DemoPost;
  from?: string;
  flat?: boolean;
}) {
  return (
    <article className={flat ? styles.flatPost : styles.card}>
      <Link
        href={{ pathname: `/post/${post.id}`, query: from ? { from } : undefined }}
        className={styles.cardContent}
      >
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
    </article>
  );
}

export function FollowCard({ post }: { post: DemoPost }) {
  const { t } = useTranslation('common');
  const { authorDomain, authorName, authorAvatar } = postAuthor(
    post,
    t('社区用户'),
  );

  return (
    <article className={styles.followCard}>
      <div className={styles.followAuthor}>
        <Link href={authorDomain ? `/${authorDomain}` : `/post/${post.id}`}>
          <img
            loading="lazy"
            decoding="async"
            src={authorAvatar}
            alt={authorName}
          />
        </Link>
        <div>
          <Link href={authorDomain ? `/${authorDomain}` : `/post/${post.id}`}>
            <strong>
              {authorName}
              {post?.official && !redNoteId(authorDomain) && <OfficialBadge />}
            </strong>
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
        showBlock={false}
      />
    </article>
  );
}

export default function LoggedInHome() {
  const { t } = useTranslation('common');
  const openChannels = useChannels();
  const [activeFeed, setActiveFeed] = useState<'follow' | 'discover' | 'recommended'>(
    'discover',
  );
  const { query } = useRouter();
  useEffect(() => {
    if (query.tab === 'latest') setActiveFeed('discover');
  }, [query.tab]);
  const [localPosts, setLocalPosts] = useState<DemoPost[]>([]);
  const {
    posts: serverPosts,
    loading: isFeedLoading,
    failed,
    retry,
    more,edge,loadMore,
  } = useChronologicalPosts(activeFeed==='discover');
  const sidebarExpanded = useSidebarExpanded();
  const guideArticles = useGuideHighlights();

  useEffect(() => {
    if (DEMO_CONTENT_ENABLED) setLocalPosts(getLocalPosts());
  }, []);

  const feedContent = useRef<HTMLDivElement>(null);
  const [columnCount, setColumnCount] = useState(2);
  useEffect(() => {
    const element = feedContent.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width } = entry.contentRect;
      if (width >= 1000) setColumnCount(5);
      else if (width > 900) setColumnCount(3);
      else setColumnCount(2);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const discoverColumns = useMemo(() => {
    const columns = Array.from({ length: columnCount }, (): DemoPost[] => []);
    const posts = [...serverPosts, ...localPosts];
    if (DEMO_CONTENT_ENABLED) {
      // Read the sample masonry layout row by row before redistributing it.
      demoPostColumns[0].forEach((_, row) => {
        demoPostColumns.forEach((column) => {
          if (column[row]) posts.push(column[row]);
        });
      });
    }
    const unique = new Map<string, DemoPost>();
    for (const post of posts) {
      if (!post.rssSource && !unique.has(post.id)) unique.set(post.id, post);
    }
    Array.from(unique.values()).forEach((post, index) => columns[index % columns.length].push(post));
    return columns;
  }, [serverPosts, localPosts, columnCount]);
  const grid = columnCount === 5 ? 'grid-cols-5' : columnCount === 3 ? 'grid-cols-3' : 'grid-cols-2';
  const recommendedPosts = [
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
        <div className="community-content">
          <nav className={styles.modules} aria-label={t('本地生活')}>
            {communityModules.local.entries.filter(([href]) => href !== '/explore').map(([href, label, Icon]) => (
              <Link key={href} href={href} className={channels.serviceCard} data-channel={href.slice(1)}>
                <span className={channels.serviceIcon}><Icon size={22} aria-hidden /></span>
                <strong>{t(label)}</strong>
              </Link>
            ))}
            <button type="button" className={styles.allModules} aria-haspopup="dialog"
              onClick={openChannels}>
              <span className={channels.serviceIcon}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                  {[3,14].flatMap(x => [3,14].map(y => <rect key={x+'-'+y} x={x} y={y} width="7" height="7" rx="2" />))}
                </svg>
              </span>
              <strong>{t('全部')}</strong>
            </button>
          </nav>

          <AdColumns
            page="home"
            sidebar={
              <>
                <Highlights />
                <CommunityHighlights posts={recommendedPosts.filter(p => !p.rssSource && p.publicationKind !== 'industry')} />
                <div data-wide-only><LocalLinks /></div>
                <SkiServiceLinks />
              </>
            }
          >
            <div>
              <SkiHighlights articles={guideArticles.ski ?? []} />
              <CampingHighlights />
              <GuideHighlights guide="camping" articles={guideArticles.camping ?? []} />
            </div>
          </AdColumns>

          <div className={styles.feedTabs}>
            <PillTabs label={t('信息流切换')}>
              <PillTab active={activeFeed === 'recommended'} onClick={() => setActiveFeed('recommended')}>
                {t('推荐')}
              </PillTab>
              <PillTab
                active={activeFeed === 'follow'}
                onClick={() => setActiveFeed('follow')}
              >
                {t('关注')}
              </PillTab>
              <PillTab
                active={activeFeed === 'discover'}
                onClick={() => activeFeed==='discover'?retry():setActiveFeed('discover')}
              >
                {t('最新')}
              </PillTab>
            </PillTabs>
          </div>

          <div className={styles.feedContent} ref={feedContent}>
            {activeFeed === 'recommended' ? (
              <Recommendations />
            ) : failed && !serverPosts.length && !DEMO_CONTENT_ENABLED ? (
              <FeedError retry={retry} />
            ) : isFeedLoading &&
              !serverPosts.length &&
              !DEMO_CONTENT_ENABLED ? (
              <SlowLoad>
                <div
                  className={`${styles.feedSkeleton} ${grid}`}
                  aria-label={t('正在加载帖子')}
                >
                  {Array.from({ length: columnCount * 4 }).map((_, index) => (
                    <div className={styles.skeletonCard} key={index}>
                      <Skeleton width="100%" height={150} radius={8} />
                      <Skeleton width="76%" />
                      <Skeleton width="94%" />
                      <Skeleton width="42%" />
                    </div>
                  ))}
                </div>
              </SlowLoad>
            ) : activeFeed === 'discover' ? (
              discoverColumns.every((column) => column.length === 0) ? (
                <EmptyState
                  title={t('暂时没有帖子')}
                  description={t('成为第一个分享本地生活的人。')}
                  actionLabel={t('创建帖子')}
                  actionHref="/dock/publications/edit"
                />
              ) : (
                <div className={`${styles.feed} ${grid}`}>
                  {discoverColumns.map((column, columnIndex) => (
                    <div className={styles.column} key={columnIndex}>
                      {column.map((post) => (
                        <PostCard flat post={post} key={post.id} />
                      ))}
                    </div>
                  ))}
                </div>
              )
            ) : <Following /> }
            {activeFeed==='discover' && serverPosts.length>0 && <div ref={edge}>
              {failed ? <FeedError retry={loadMore}/> : more && <Button variant="secondary" disabled={isFeedLoading} onClick={loadMore}>{t(isFeedLoading?'正在加载帖子':'加载更多帖子')}</Button>}
            </div>}
          </div>
        </div>
      </main>
    </div>
  );
}

function Following() {
  const { t } = useTranslation('common');
  const { posts, loading, failed, retry } = usePublishedPosts('following', 24, undefined, '', 'local');
  if (failed) return <FeedError retry={retry} />;
  if (loading && !posts.length) return null;
  if (!posts.length) return <EmptyState title={t('关注列表还是空的')}
    description={t('关注感兴趣的用户后，他们的新内容会出现在这里。')}
    actionLabel={t('去发现')} actionHref="/explore?tab=latest" />;
  return <div className={styles.followFeed}>{posts.map(post => <FollowCard post={post} key={post.id} />)}</div>;
}
