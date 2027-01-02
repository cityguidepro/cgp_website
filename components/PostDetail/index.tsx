import Contact from '@/components/ListingDetail/Contact';
import Breadcrumbs from '@/components/Dock/Breadcrumbs';
import usePublishedPosts from '@/hooks/usePublishedPosts';
import ManagePost from '@/components/PostComments/ManagePost';
import OfficialBadge from '@/components/OfficialBadge';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';
import { useTranslation } from 'next-i18next';
import {
  BookmarkSimple,
  CaretUp,
  ChatCircle,
  Play,
  ShareNetwork,
  Flag,
  UserMinus,
} from '@/components/icons';

import { cleanTopics, noteText, redNoteId } from '@/utils/rednote';
import ContentTag from '@/components/ContentTag';
import { userAtom } from '@/utils/store';

import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import { DemoPost, demoPosts, postAuthor } from '@/utils/demo-posts';
import { getLocalPosts } from '@/utils/local-posts';
import { article, interaction, moderation } from '@api';
import { localizedArticleToDemoPost } from '@/utils/article-post';
import styles from './index.module.scss';
import PostComments from '@/components/PostComments';
import Skeleton, { SlowLoad } from '@/components/Skeleton';

function RelatedPosts({ topicId, postId }: { topicId: number; postId: string }) {
  const { t } = useTranslation('common');
  const { posts, failed } = usePublishedPosts('feed', 4, topicId);
  const related = posts.filter((post) => post.id !== postId).slice(0, 3);
  if (failed || !related.length) return null;

  return (
    <section className={styles.relatedPosts} aria-label={t('同主题帖子')}>
      <h2>{t('同主题帖子')}</h2>
      <ul>
        {related.map((post) => (
          <li key={post.id}><Link href={`/post/${post.id}/`}>{post.title}</Link></li>
        ))}
      </ul>
    </section>
  );
}

type Neighbor = { id: number; article_title: string };
type Neighbors = { previous?: Neighbor | null; next?: Neighbor | null };

export type InitialPost = { post: DemoPost; neighbors: Neighbors };

export default function PostDetail({ initial }: { initial: InitialPost | null }) {
  const router = useRouter();
  const user = useAtomValue(userAtom);
  const { t } = useTranslation('common');
  const [post, setPost] = useState<DemoPost | null>(initial?.post ?? null);
  const [neighbors, setNeighbors] = useState<Neighbors>(initial?.neighbors ?? {});
  const note = post?.official && redNoteId(post.authorDomain) ? noteText(post.content) : null;
  const [isLoadingPost, setIsLoadingPost] = useState(!initial);
  const [loadError, setLoadError] = useState(false);
  const [isServerPost, setIsServerPost] = useState(Boolean(initial));
  const [serverArticleId, setServerArticleId] = useState<number | null>(initial ? Number(initial.post.id) : null);
  const [votes, setVotes] = useState(0);
  const [voted, setVoted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [commentCount, setCommentCount] = useState(0);
  const [shared, setShared] = useState(false);
  const [following, setFollowing] = useState(false);
  const [reported, setReported] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [interactionBusy, setInteractionBusy] = useState(false);
  const sidebarExpanded = useSidebarExpanded();
  const { authorDomain, authorName, authorAvatar } = postAuthor(
    post,
    t('社区用户'),
  );
  useEffect(() => {
    if (!router.isReady || initial) return;
    let active = true;
    setIsLoadingPost(true);
    setLoadError(false);
    setPost(null);setNeighbors({});
    setVotes(0);
    setCommentCount(0);
    setVoted(false);
    setSaved(false);
    setFollowing(false);
    setIsServerPost(false);
    setServerArticleId(null);
    const id = Array.isArray(router.query.id)
      ? router.query.id[0]
      : router.query.id;
    if (id && /^\d+$/.test(id)) {
      article
        .articleDetail({ article_id: Number(id) })
        .then((response) => {
          if (!active) return;
          if (response.code === 0) {
            const row=response.data.article_info as typeof response.data.article_info & {previous?:Neighbor;next?:Neighbor};
            setNeighbors({previous:row.previous,next:row.next});
            setPost(localizedArticleToDemoPost(response.data.article_info, router.locale));
            setIsServerPost(true);
            setServerArticleId(Number(id));
          } else {
            setLoadError(true);
          }
        })
        .catch(() => {
          if (!active) return;
          setIsServerPost(false);
          setServerArticleId(null);
          setLoadError(true);
        })
        .finally(() => {
          if (active) setIsLoadingPost(false);
        });
      return () => {
        active = false;
      };
    }
    const localPost = DEMO_CONTENT_ENABLED
      ? (getLocalPosts().find((item) => item.id === id) ??
        demoPosts.find((item) => item.id === id))
      : undefined;
    setPost(localPost ?? null);
    setIsLoadingPost(false);
    return () => {
      active = false;
    };
  }, [initial, router.isReady, router.query.id, router.locale]);

  useEffect(() => {
    if (!serverArticleId) return;
    interaction
      .getArticleSummary(serverArticleId)
      .then((response) => {
        if (response.code === 0) {
          setVotes(response.data.like_count);
          setCommentCount(response.data.comment_count);
        }
      })
      .catch(() => undefined);
    interaction
      .getStatus(serverArticleId, post?.authorId)
      .then((response) => {
        if (response.code === 0) {
          setVoted(response.data.liked);
          setSaved(response.data.favorited);
          setFollowing(response.data.following);
        }
      })
      .catch(() => undefined);
  }, [serverArticleId, post?.authorId]);

  const toggleVote = async () => {
    if (serverArticleId) {
      if (interactionBusy) return;
      setInteractionBusy(true);
      try {
        const response = await interaction.toggleLike(serverArticleId);
        if (response.code === 0) {
          setVoted(response.data.liked);
          setVotes(response.data.count);
        } else window.alert(response.msg || '请先登录');
      } catch {
        window.alert('操作失败，请确认已经登录');
      } finally {
        setInteractionBusy(false);
      }
      return;
    }
    setVotes((value) => value + (voted ? -1 : 1));
    setVoted((value) => !value);
  };

  const toggleSave = async () => {
    if (!serverArticleId) {
      setSaved((value) => !value);
      return;
    }
    const response = await interaction
      .toggleFavorite(serverArticleId)
      .catch(() => null);
    if (response?.code === 0) setSaved(response.data.favorited);
    else window.alert('操作失败，请确认已经登录');
  };

  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title: post?.title, url: location.href });
      setShared(true);
      window.setTimeout(() => setShared(false), 1600);
      return;
    }
    await navigator.clipboard?.writeText(location.href);
    setShared(true);
    window.setTimeout(() => setShared(false), 1600);
  };

  return (
    <div className={sidebarExpanded ? styles.page : styles.pageCollapsed}>
      <Head>
        <title>{post ? `${post.title} · CityGuidePro` : `${t('帖子详情')} · CityGuidePro`}</title>
        {post?.description && <meta name="description" content={post.description} />}
      </Head>
      <main className={styles.article}>
        <Breadcrumbs
          title={post?.title || t('帖子详情')}
          root={authorDomain && router.query.from==='/'+authorDomain && /^[a-zA-Z0-9_-]+$/.test(authorDomain) ? {href:'/'+authorDomain,label:authorName||t('个人主页')} : post?.publicationKind === 'demand' ? { href: '/commerce-news', label: 'Global Trade' } : undefined}
          parent={typeof router.query.from === 'string' ? router.query.from.replace(/\/$/, '') :
            post?.publicationKind === 'demand' ? '/demands' :
            post?.publicationKind === 'pal' ? '/pal' :
            post?.publicationKind === 'market' ? '/market' :
            post?.publicationKind === 'property' ? '/real-estate' :
            post?.rssSource ? (post.newsSection === 'commerce' ? '/commerce-news' : '/news') : '/explore'}
        />
        {isLoadingPost ? (
          <SlowLoad>
            <div className={styles.loadingCard} aria-label={t('正在加载帖子')}>
              <Skeleton width="62%" height={30} />
              <div className={styles.loadingAuthor}>
                <Skeleton width={32} height={32} radius={16} />
                <Skeleton width={130} />
              </div>
              <Skeleton width="100%" height={320} radius={8} />
              <Skeleton width="94%" />
              <Skeleton width="78%" />
            </div>
          </SlowLoad>
        ) : loadError || !post ? (
          <div className={styles.loadingCard} role="status">
            <h1>{t('帖子暂时无法加载')}</h1>
            {Number(router.query.id) > 0 && (
              <ManagePost
                key={String(router.query.id)}
                id={Number(router.query.id)}
              />
            )}
            <p>{t('请稍后重试，或返回上一页。')}</p>
          </div>
        ) : (
          <div className={styles.detailCard}>
            <div className="flex items-start justify-between gap-3">
              <h1 className="min-w-0 break-words">{post.title}</h1>
              {isServerPost && serverArticleId && (
                <ManagePost key={serverArticleId} id={serverArticleId} />
              )}
            </div>
            <div className={styles.author}>
              {authorDomain ? (
                <Link
                  href={`/${authorDomain}`}
                  className={styles.authorProfile}
                >
                  <img src={authorAvatar} alt="" />
                  <strong>
                    {authorName}
                    {post?.official && !note && <OfficialBadge />}
                  </strong>
                </Link>
              ) : (
                <div className={styles.authorProfile}>
                  <img src={authorAvatar} alt="" />
                  <strong>
                    {authorName}
                    {post?.official && !note && <OfficialBadge />}
                  </strong>
                </div>
              )}
              {post.createTime ? (
                <time
                  dateTime={new Date(post.createTime * 1000).toISOString()}
                  suppressHydrationWarning
                >
                  {post.rssSource?.publishedAt
                    ? new Date(post.createTime * 1000).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
                    : new Date(post.createTime * 1000).toLocaleDateString()}
                </time>
              ) : null}
              {isServerPost && post.authorId && (
                <button
                  type="button"
                  className={styles.toolButton}
                  onClick={async () => {
                    const response = await interaction
                      .toggleFollow(post.authorId!)
                      .catch(() => null);
                    if (response?.code === 0)
                      setFollowing(response.data.following);
                    else window.alert('请先登录');
                  }}
                >
                  {following ? '已关注' : '关注'}
                </button>
              )}
            </div>

            <section className={styles.body}>
              {(post.media?.length || post.type !== 'text') && (
                <div
                  className={
                    post.media && post.media.length > 1
                      ? styles.mediaGallery
                      : styles.media
                  }
                >
                  {post.media?.length ? (
                    post.media.map((item, index) =>
                      item.type === 'video' ? (
                        <video
                          key={item.url}
                          src={item.url}
                          controls
                          playsInline
                        />
                      ) : (
                        <img
                          key={item.url}
                          src={item.url}
                          alt={`${post.title} ${index + 1}`}
                        />
                      ),
                    )
                  ) : (
                    <>
                      {post.mediaType === 'video' ? (
                        <video src={post.image} controls playsInline />
                      ) : (
                        <img
                          src={
                            post.id === 'ontario-gallery'
                              ? '/figma/home/detail-image.jpg'
                              : post.image
                          }
                          alt={post.title}
                        />
                      )}
                      {post.type === 'video' && post.mediaType !== 'video' && (
                        <span className={styles.play} aria-label={t('xhs.video')}>
                          <Play size={28} weight="fill" />
                        </span>
                      )}
                      {DEMO_CONTENT_ENABLED &&
                        !isServerPost &&
                        post.type === 'gallery' && (
                          <span className={styles.galleryCount}>1 / 3</span>
                        )}
                    </>
                  )}
                </div>
              )}

              <div className={styles.copy}>
                {!post.rssSource && !note?.paragraphs.length && <p>{cleanTopics(post.description)}</p>}
                {post.rssSource?.translatedSummary && <p>{post.rssSource.translatedSummary}</p>}
                {(note?.paragraphs ?? post.content).map((paragraph, index) => (
                  <p key={index}>{cleanTopics(paragraph)}</p>
                ))}
                {!isServerPost && (
                  <p className={styles.demoNotice}>
                    本文为 CityGuidePro MVP 界面测试生成的模拟内容。
                  </p>
                )}
                {post.rssSource && (
                  <p>
                    {t('来源')} · {post.rssSource.name}
                    {' · '}
                    <a href={post.rssSource.url} target="_blank" rel="noopener noreferrer">{t('查看原文')}</a>
                  </p>
                )}
                <ContentTag className={styles.tag}>{note?.tags.length ? note.tags.map(tag => '#' + tag).join(' ') : post.tag}</ContentTag>
                {note?.source && <p className={styles.sourceLink}>{authorName} · <a href={note.source} target="_blank" rel="noopener noreferrer">{t('xhs.originalPost')} ↗</a></p>}
                {post.region && <span> · {post.region}</span>}
              </div>
            </section>

            <footer className={styles.toolbar}>
              <div className={`${styles.vote} ${voted ? styles.selected : ''}`}>
                <button type="button" onClick={toggleVote}>
                  <CaretUp size={16} weight="fill" />
                  {t('赞同')} <strong>{votes}</strong>
                </button>
              </div>
              <button
                type="button"
                className={styles.toolButton}
                onClick={() =>
                  document.getElementById('comments')?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  })
                }
              >
                <ChatCircle size={18} /> {t('评论')}
                {isServerPost && commentCount > 0 ? ` ${commentCount}` : ''}
              </button>
              <button
                type="button"
                className={`${styles.toolButton} ${saved ? styles.saved : ''}`}
                onClick={toggleSave}
              >
                <BookmarkSimple size={18} weight={saved ? 'fill' : 'regular'} />
                {saved ? t('已收藏') : t('收藏')}
              </button>
              {isServerPost && serverArticleId && (
                <button
                  type="button"
                  className={`${styles.toolButton} ${
                    reported ? styles.saved : ''
                  }`}
                  disabled={reported}
                  onClick={async () => {
                    const response = await moderation
                      .report({
                        target_type: 'article',
                        target_id: serverArticleId,
                        reason: 'other',
                        details: '用户从帖子详情页提交举报',
                      })
                      .catch(() => null);
                    if (response?.code === 0) setReported(true);
                    else window.alert('举报失败，请先登录');
                  }}
                >
                  <Flag size={18} weight={reported ? 'fill' : 'regular'} />{' '}
                  {reported ? '已举报' : '举报'}
                </button>
              )}
              {isServerPost && post.authorId && (
                <button
                  type="button"
                  className={`${styles.toolButton} ${
                    blocked ? styles.saved : ''
                  }`}
                  onClick={async () => {
                    if (
                      !window.confirm(
                        blocked
                          ? '取消屏蔽该用户？'
                          : '屏蔽后将不再看到该用户的内容，确定吗？',
                      )
                    )
                      return;
                    const response = await moderation
                      .toggleBlock(post.authorId!)
                      .catch(() => null);
                    if (response?.code === 0) setBlocked(response.data.blocked);
                    else window.alert('操作失败，请先登录');
                  }}
                >
                  <UserMinus size={18} /> {blocked ? '已屏蔽' : '屏蔽'}
                </button>
              )}
              <button
                type="button"
                className={`${styles.toolButton} ${shared ? styles.saved : ''}`}
                onClick={share}
              >
                <ShareNetwork size={18} weight={shared ? 'fill' : 'regular'} />{' '}
                {shared ? t('已复制') : t('分享')}
              </button>
            </footer>

            {isServerPost && post.official && redNoteId(post.authorDomain) ? (
              (neighbors.previous || neighbors.next) && <nav className={styles.relatedPosts} aria-label={t('同一作者的帖子')}>
                {(['previous','next'] as const).map(key=>{
                  const item=neighbors[key];
                  return item && <p key={key}><Link href={{pathname:'/post/'+item.id,query:router.query.from==='/'+authorDomain?{from:router.query.from}:undefined}}>
                    {t(key==='previous'?'上一篇':'下一篇')} · {item.article_title || t('帖子详情')}
                  </Link></p>
                })}
              </nav>
            ) : isServerPost && post.topicId && (
              <RelatedPosts topicId={post.topicId} postId={post.id} />
            )}

            {isServerPost && serverArticleId && (
              <PostComments
                key={serverArticleId}
                articleId={serverArticleId}
                currentUser={user}
                onCountChange={setCommentCount}
              />
            )}
          </div>
        )}
      </main>
      {(post?.publicationKind === 'market' || post?.publicationKind === 'pal') && (
        <Contact seller={post.publicationKind === 'market'} contact={post.contact}
          profile={post.authorDomain === 'user' ? undefined : post.authorDomain} comments={isServerPost && !!serverArticleId} />
      )}
    </div>
  );
}
