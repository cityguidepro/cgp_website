import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';
import { useTranslation } from 'next-i18next';
import {
  BookmarkSimple,
  ArrowLeft,
  Bell,
  BookOpen,
  Buildings,
  CaretLeft,
  CaretRight,
  CaretUp,
  ChatCircle,
  GameController,
  HouseLine,
  Play,
  PlusCircle,
  ShareNetwork,
  Flag,
  UserMinus,
  ShoppingBag,
  Sliders,
  UserSquare,
  Wrench,
} from '@phosphor-icons/react';
import Logo from '@/components/Logo';
import TopbarActions from '@/components/TopbarActions';
import ContentTag from '@/components/ContentTag';
import { userAtom } from '@/utils/store';
import { accountLink } from '@/utils/account-navigation';
import { DemoPost, getDemoPost } from '@/utils/demo-posts';
import { getLocalPosts } from '@/utils/local-posts';
import { article, interaction, moderation } from '@api';
import { articleToDemoPost } from '@/utils/article-post';
import styles from './index.module.scss';
import PostComments from '@/components/PostComments';
import LegalFooterLinks from '@/components/LegalFooterLinks';
import Skeleton from '@/components/Skeleton';

const primaryNav = [
  { label: '首页', href: '/explore', icon: HouseLine },
  { label: '找搭子', href: '/pal', icon: GameController },
  { label: '二手好物', href: '/market', icon: ShoppingBag },
  { label: '地产', href: '/real-estate', icon: Buildings },
  { label: '本地服务', href: '/local-service', icon: Wrench },
  { label: '文档', href: '/docs', icon: BookOpen },
];

const accountNav = [
  { label: '通知', href: '/dock/notifications', icon: Bell },
  { label: '设置', href: '/dock/settings/profile', icon: Sliders },
  { label: '个人主页', href: '/__profile__', icon: UserSquare },
];

export default function PostDetail() {
  const router = useRouter();
  const user = useAtomValue(userAtom);
  const loggedIn = Boolean(user?.id);
  const { t } = useTranslation('common');
  const [post, setPost] = useState<DemoPost>(() => getDemoPost());
  const [isLoadingPost, setIsLoadingPost] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [isServerPost, setIsServerPost] = useState(false);
  const [serverArticleId, setServerArticleId] = useState<number | null>(null);
  const [votes, setVotes] = useState(120);
  const [voted, setVoted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [commentCount, setCommentCount] = useState(0);
  const [shared, setShared] = useState(false);
  const [following, setFollowing] = useState(false);
  const [reported, setReported] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [interactionBusy, setInteractionBusy] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const authorDomain = post.authorDomain || 'kathleen';
  const authorName = post.authorName || 'Kathleen';
  const authorAvatar = post.authorAvatar || '/figma/home/avatar.png';
  const sourcePath = Array.isArray(router.query.from)
    ? router.query.from[0]
    : router.query.from;
  const safeSourcePath =
    sourcePath && /^\/[a-zA-Z0-9_-]+\/?$/.test(sourcePath)
      ? sourcePath
      : null;
  const backHref =
    safeSourcePath || (post.publicationKind === 'pal'
      ? '/pal'
      : post.publicationKind === 'market'
        ? '/market'
        : post.publicationKind === 'property'
          ? '/real-estate'
          : '/explore');
  const activeNavHref = post.publicationKind === 'pal'
    ? '/pal'
    : post.publicationKind === 'market'
      ? '/market'
      : post.publicationKind === 'property'
        ? '/real-estate'
        : '/explore';

  useEffect(() => {
    if (!router.isReady) return;
    let active = true;
    setIsLoadingPost(true);
    setLoadError(false);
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
            setPost(articleToDemoPost(response.data.article_info));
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
      return () => { active = false; };
    }
    const localPost = getLocalPosts().find((item) => item.id === id) ?? getDemoPost(id);
    setPost(localPost);
    setIsLoadingPost(false);
    return () => { active = false; };
  }, [router.isReady, router.query.id]);

  useEffect(() => {
    if (!serverArticleId) return;
    interaction.getArticleSummary(serverArticleId).then((response) => {
      if (response.code === 0) {
        setVotes(response.data.like_count);
        setCommentCount(response.data.comment_count);
      }
    }).catch(() => undefined);
    interaction.getStatus(serverArticleId, post.authorId).then((response) => {
      if (response.code === 0) {
        setVoted(response.data.liked);
        setSaved(response.data.favorited);
        setFollowing(response.data.following);
      }
    }).catch(() => undefined);
  }, [serverArticleId, post.authorId]);

  const toggleVote = async () => {
    if (serverArticleId) {
      if (interactionBusy) return;
      setInteractionBusy(true);
      try {
        const response = await interaction.toggleLike(serverArticleId);
        if (response.code === 0) { setVoted(response.data.liked); setVotes(response.data.count); }
        else window.alert(response.msg || '请先登录');
      } catch { window.alert('操作失败，请确认已经登录'); }
      finally { setInteractionBusy(false); }
      return;
    }
    setVotes((value) => value + (voted ? -1 : 1));
    setVoted((value) => !value);
  };

  const toggleSave = async () => {
    if (!serverArticleId) { setSaved((value) => !value); return; }
    const response = await interaction.toggleFavorite(serverArticleId).catch(() => null);
    if (response?.code === 0) setSaved(response.data.favorited);
    else window.alert('操作失败，请确认已经登录');
  };

  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title: post.title, url: location.href });
      setShared(true);
      window.setTimeout(() => setShared(false), 1600);
      return;
    }
    await navigator.clipboard?.writeText(location.href);
    setShared(true);
    window.setTimeout(() => setShared(false), 1600);
  };

  return (
    <div className={styles.page}>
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
        <nav aria-label={t('主要导航')}>
          {primaryNav.map(({ label, href, icon: Icon }) => (
            <Link
              href={href}
              key={label}
              className={href === activeNavHref ? styles.active : ''}
            >
              <Icon size={22} />
              <span>{t(label)}</span>
            </Link>
          ))}
        </nav>
        <Link href="/dock/publications/edit" className={styles.create}>
          <PlusCircle size={22} />
          <span>{t('创建帖子')}</span>
        </Link>
        <nav className={styles.accountNav} aria-label={t('账户导航')}>
          {accountNav.map(({ label, href, icon: Icon }) => (
            <Link
              href={accountLink(loggedIn, href === '/__profile__' ? `/${user?.domain || user?.nickname || 'vincent'}` : href)}
              key={label}
            >
              <Icon size={22} />
              <span>{t(label)}</span>
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className={styles.sidebarToggle}
          onClick={() => setSidebarExpanded((value) => !value)}
          aria-label={t(sidebarExpanded ? '折叠侧边栏' : '展开侧边栏')}
        >
          {sidebarExpanded ? <CaretLeft size={16} /> : <CaretRight size={16} />}
        </button>
      </aside>

      <main
        className={`${styles.article} ${
          !sidebarExpanded ? styles.articleCollapsed : ''
        }`}
      >
        <Link href={backHref} className={styles.backButton}>
          <ArrowLeft size={18} /> {t('返回')}
        </Link>
        {isLoadingPost ? (
          <div className={styles.loadingCard} aria-label={t('正在加载帖子')}>
            <Skeleton width="62%" height={30} />
            <div className={styles.loadingAuthor}><Skeleton width={32} height={32} radius={16} /><Skeleton width={130} /></div>
            <Skeleton width="100%" height={320} radius={8} />
            <Skeleton width="94%" /><Skeleton width="78%" />
          </div>
        ) : loadError ? (
          <div className={styles.loadingCard} role="status">
            <h1>{t('帖子暂时无法加载')}</h1>
            <p>{t('请稍后重试，或返回上一页。')}</p>
          </div>
        ) : (
        <div className={styles.detailCard}>
        <h1>{post.title}</h1>
        <div className={styles.author}>
          <Link href={`/${authorDomain}`} className={styles.authorProfile}>
            <img src={authorAvatar} alt={authorName} />
            <strong>{authorName}</strong>
          </Link>
          <span>1小时前</span>
          {isServerPost && post.authorId && <button type="button" className={styles.toolButton} onClick={async () => {
            const response = await interaction.toggleFollow(post.authorId!).catch(() => null);
            if (response?.code === 0) setFollowing(response.data.following); else window.alert('请先登录');
          }}>{following ? '已关注' : '关注'}</button>}
        </div>

        <section className={styles.body}>
          {(post.media?.length || post.type !== 'text') && (
            <div className={post.media && post.media.length > 1 ? styles.mediaGallery : styles.media}>
              {post.media?.length ? post.media.map((item, index) => (
                item.type === 'video'
                  ? <video key={item.url} src={item.url} controls playsInline />
                  : <img key={item.url} src={item.url} alt={`${post.title} ${index + 1}`} />
              )) : (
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
                <span className={styles.play} aria-label="播放视频">
                  <Play size={28} weight="fill" />
                </span>
              )}
              {post.type === 'gallery' && (
                <span className={styles.galleryCount}>1 / 3</span>
              )}
                </>
              )}
            </div>
          )}

          <div className={styles.copy}>
            <p>{post.description}</p>
            {post.content.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {!isServerPost && (
              <p className={styles.demoNotice}>
                本文为 CityGuidePro MVP 界面测试生成的模拟内容。
              </p>
            )}
            <ContentTag className={styles.tag}>{post.tag}</ContentTag>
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
          {isServerPost && serverArticleId && <button type="button" className={`${styles.toolButton} ${reported ? styles.saved : ''}`} disabled={reported} onClick={async () => {
            const response = await moderation.report({ target_type: 'article', target_id: serverArticleId, reason: 'other', details: '用户从帖子详情页提交举报' }).catch(() => null);
            if (response?.code === 0) setReported(true); else window.alert('举报失败，请先登录');
          }}><Flag size={18} weight={reported ? 'fill' : 'regular'} /> {reported ? '已举报' : '举报'}</button>}
          {isServerPost && post.authorId && <button type="button" className={`${styles.toolButton} ${blocked ? styles.saved : ''}`} onClick={async () => {
            if (!window.confirm(blocked ? '取消屏蔽该用户？' : '屏蔽后将不再看到该用户的内容，确定吗？')) return;
            const response = await moderation.toggleBlock(post.authorId!).catch(() => null);
            if (response?.code === 0) setBlocked(response.data.blocked); else window.alert('操作失败，请先登录');
          }}><UserMinus size={18} /> {blocked ? '已屏蔽' : '屏蔽'}</button>}
          <button
            type="button"
            className={`${styles.toolButton} ${shared ? styles.saved : ''}`}
            onClick={share}
          >
            <ShareNetwork size={18} weight={shared ? 'fill' : 'regular'} />{' '}
            {shared ? t('已复制') : t('分享')}
          </button>
        </footer>

        {isServerPost && serverArticleId && (
          <PostComments
            articleId={serverArticleId}
            currentUser={user}
            onCountChange={setCommentCount}
          />
        )}
        <LegalFooterLinks />
        </div>
        )}
      </main>
    </div>
  );
}
