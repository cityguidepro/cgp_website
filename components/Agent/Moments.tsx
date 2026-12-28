import { useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';
import { PostCard } from '@/components/LoggedInHome';
import styles from './index.module.scss';
import { useRouter } from 'next/router';
import { DemoPost, demoPosts } from '@/utils/demo-posts';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import { getLocalPosts } from '@/utils/local-posts';
import { article } from '@api';
import { articleToDemoPost } from '@/utils/article-post';
import EmptyState from '@/components/EmptyState';
import { NotePencil } from '@/components/icons';

export default function Moments() {
  const router = useRouter();
  const { t } = useTranslation('common');
  const [posts, setPosts] = useState<DemoPost[]>([]);

  useEffect(() => {
    if (!router.isReady) return;
    const domain = String(router.query.user || '').toLowerCase();
    const localPosts = getLocalPosts().filter(
      (post) => post.authorDomain?.toLowerCase() === domain,
    );
    article
      .getArticleList({ limit: 50, author_domain: domain })
      .then((response) => {
        const serverPosts =
          response.code === 0
            ? response.data.article_list.map(articleToDemoPost)
            : [];
        const nextPosts = serverPosts.length
          ? serverPosts
          : DEMO_CONTENT_ENABLED && localPosts.length
          ? localPosts
          : DEMO_CONTENT_ENABLED && domain === 'kathleen'
          ? demoPosts.slice(0, 3)
          : [];
        setPosts(
          [...nextPosts].sort(
            (a, b) => (b.createTime || 0) - (a.createTime || 0),
          ),
        );
      })
      .catch(() => setPosts(localPosts));
  }, [router.isReady, router.query.user]);

  if (!posts.length) {
    return (
      <div className={styles.profileFeed}>
        <EmptyState
          compact
          icon={<NotePencil size={28} />}
          title={t('暂无公开动态')}
          description={t('该用户尚未发布公开内容。')}
        />
      </div>
    );
  }

  return (
    <div className={`${styles.publicGrid} ${styles.profileFeed}`}>
      {posts.map((post) => (
        <PostCard
          flat
          key={post.id}
          post={post}
          from={`/${String(router.query.user || '')}`}
        />
      ))}
    </div>
  );
}
