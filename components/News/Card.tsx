import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import type { DemoPost } from '@/utils/demo-posts';
import feed from '../LoggedInHome/index.module.scss';
import styles from './index.module.scss';

export default function NewsCard({
  post,
  sample,
}: {
  post: DemoPost;
  sample?: boolean;
}) {
  const { t } = useTranslation('common');
  const publishedAt = post.rssSource?.publishedAt;
  const originalDate = publishedAt ? new Date(publishedAt * 1000) : undefined;
  return (
    <article className={feed.followCard}>
      <Link
        href={{ pathname: '/post/[id]', query: { id: post.id, from: '/news' } }}
        className={styles.story}
      >
        <div className={feed.followContent}>
          <h2>{post.title}</h2>
          {post.description && <p>{post.description}</p>}
          <span className={styles.tag}>
            {sample && t('新闻示例') + ' · '}
            {post.tag}
          </span>
          {originalDate && (
            <time className={styles.tag} dateTime={originalDate.toISOString()}>
              {originalDate.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
            </time>
          )}
        </div>
        {post.image &&
          (post.mediaType === 'video' ? (
            <video muted playsInline preload="metadata" src={post.image} />
          ) : (
            <img loading="lazy" src={post.image} alt="" />
          ))}
      </Link>
    </article>
  );
}
