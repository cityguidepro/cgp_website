import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';
import { useTranslation } from 'next-i18next';
import {
  Bell,
  BookOpen,
  Buildings,
  CaretLeft,
  CaretRight,
  GameController,
  HouseLine,
  PlusCircle,
  ShoppingBag,
  Sliders,
  UserSquare,
  Wrench,
} from '@phosphor-icons/react';
import Logo from '@/components/Logo';
import TopbarActions from '@/components/TopbarActions';
import { userAtom } from '@/utils/store';
import { DemoPost, demoPostColumns, demoPosts } from '@/utils/demo-posts';
import { getLocalPosts } from '@/utils/local-posts';
import { article } from '@api';
import { articleToDemoPost } from '@/utils/article-post';
import styles from './index.module.scss';
import ContentTag from '@/components/ContentTag';
import { PillTab, PillTabs } from '@/components/PillTabs';
import LegalFooterLinks from '@/components/LegalFooterLinks';
import EmptyState from '@/components/EmptyState';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import ArticleActions from '@/components/ArticleActions';
import Skeleton from '@/components/Skeleton';
import { accountLink } from '@/utils/account-navigation';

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

function PostCard({ post }: { post: DemoPost }) {
  const { t } = useTranslation('common');
  const authorDomain = post.authorDomain || 'kathleen';
  const authorName = post.authorName || 'Kathleen';
  const authorAvatar = post.authorAvatar || '/figma/home/avatar.png';
  return (
    <article className={styles.card}>
      <Link href={`/post/${post.id}`} className={styles.cardContent}>
        {post.image && (
          <div className={styles.cover}>
            {post.mediaType === 'video' ? (
              <video src={post.image} muted playsInline preload="metadata" />
            ) : (
              <img src={post.image} alt="" />
            )}
            {post.type === 'video' && (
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
          <img src={authorAvatar} alt={authorName} />
          <strong>{authorName}</strong>
        </Link>
        <span>{t('1小时前')}</span>
        <ArticleActions articleId={/^[0-9]+$/.test(post.id) ? Number(post.id) : undefined} authorId={post.authorId} contentKey={post.id} compact mode="author" />
      </div>
      <ArticleActions articleId={/^[0-9]+$/.test(post.id) ? Number(post.id) : undefined} authorId={post.authorId} contentKey={post.id} compact />
    </article>
  );
}

function FollowCard({ post }: { post: DemoPost }) {
  const { t } = useTranslation('common');
  const authorDomain = post.authorDomain || 'kathleen';
  const authorName = post.authorName || 'Kathleen';
  const authorAvatar = post.authorAvatar || '/figma/home/avatar.png';

  return (
    <article className={styles.followCard}>
      <div className={styles.followAuthor}>
        <Link href={`/${authorDomain}`}>
          <img src={authorAvatar} alt={authorName} />
        </Link>
        <div>
          <Link href={`/${authorDomain}`}>
            <strong>{authorName}</strong>
          </Link>
          <span>{t('1小时前')}</span>
        </div>
        <ArticleActions articleId={/^[0-9]+$/.test(post.id) ? Number(post.id) : undefined} authorId={post.authorId} contentKey={post.id} compact mode="author" />
      </div>

      <Link href={`/post/${post.id}`} className={styles.followContent}>
        {post.image && (
          <div className={styles.followCover}>
            {post.mediaType === 'video' ? (
              <video src={post.image} muted playsInline preload="metadata" />
            ) : (
              <img src={post.image} alt="" />
            )}
            {post.type === 'video' && (
              <span className={styles.duration}>06:36</span>
            )}
          </div>
        )}
        <h2>{post.title}</h2>
        <p>{post.description}</p>
        <ContentTag className={styles.tag}>{post.tag}</ContentTag>
      </Link>

      <ArticleActions articleId={/^[0-9]+$/.test(post.id) ? Number(post.id) : undefined} authorId={post.authorId} contentKey={post.id} />
    </article>
  );
}

export default function LoggedInHome() {
  const user = useAtomValue(userAtom);
  const { t } = useTranslation('common');
  const [activeFeed, setActiveFeed] = useState<'follow' | 'discover'>(
    'discover',
  );
  const [localPosts, setLocalPosts] = useState<DemoPost[]>([]);
  const [serverPosts, setServerPosts] = useState<DemoPost[]>([]);
  const [isFeedLoading, setIsFeedLoading] = useState(true);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const loggedIn = Boolean(user?.id);

  useEffect(() => {
    setLocalPosts(getLocalPosts());
    article
      .getArticleList({ limit: 24, content_kind: 'post' })
      .then((response) => {
        if (response.code === 0) {
          setServerPosts(response.data.article_list.map(articleToDemoPost));
        }
      })
      .catch(() => {
        // 模拟内容继续作为后端暂时不可用时的兜底。
      })
      .finally(() => setIsFeedLoading(false));
  }, []);

  const discoverColumns: DemoPost[][] = DEMO_CONTENT_ENABLED ? demoPostColumns.map((column) => [...column]) : [[], [], [], []];
  [...serverPosts, ...(DEMO_CONTENT_ENABLED ? localPosts : [])].forEach((post, index) => {
    discoverColumns[index % discoverColumns.length].unshift(post);
  });
  const followPosts = [
    ...serverPosts,
    ...(DEMO_CONTENT_ENABLED ? [...localPosts, demoPosts[2], demoPosts[0], demoPosts[1], demoPosts[6]] : []),
  ];

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <Link href="/explore" className={styles.brand}>
          <Logo size={30} withTitle color="#173c3d" />
        </Link>
        <TopbarActions />
      </header>

      <aside
        className={`${styles.sidebar} ${
          !sidebarExpanded ? styles.sidebarCollapsed : ''
        }`}
      >
        <nav className={styles.navPrimary} aria-label={t('主要导航')}>
          {primaryNav.map(({ label, href, icon: Icon }, index) => (
            <Link
              href={href}
              key={label}
              className={index === 0 ? styles.active : ''}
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
        <nav className={styles.navAccount} aria-label={t('账户导航')}>
          {accountNav.map(({ label, href, icon: Icon }) => (
            <Link href={accountLink(loggedIn, href === '/__profile__' ? `/${user?.domain || user?.nickname || 'vincent'}` : href)} key={label}>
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

        <div className={styles.feedContent}>{isFeedLoading && serverPosts.length === 0 ? (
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
          discoverColumns.every(column => column.length === 0) ? <EmptyState title={t('暂时没有帖子')} description={t('成为第一个分享本地生活的人。')} actionLabel={t('创建帖子')} actionHref="/dock/publications/edit" /> : <div className={styles.feed}>
            {discoverColumns.map((column, columnIndex) => (
              <div className={styles.column} key={columnIndex}>
                {column.map((post, postIndex) => (
                  <PostCard post={post} key={`${columnIndex}-${postIndex}`} />
                ))}
              </div>
            ))}
          </div>
        ) : (
          followPosts.length === 0 ? <EmptyState title={t('关注列表还是空的')} description={t('关注感兴趣的用户后，他们的新内容会出现在这里。')} actionLabel={t('去发现')} actionHref="/explore" /> : <div className={styles.followFeed}>
            {followPosts.map((post) => (
              <FollowCard post={post} key={post.id} />
            ))}
          </div>
        )}</div>
        <LegalFooterLinks />
      </main>
    </div>
  );
}
