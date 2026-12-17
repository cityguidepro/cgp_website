import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import ArticleActions from '@/components/ArticleActions';
import OfficialBadge from '@/components/OfficialBadge';
import { Article, ArrowSquareOut } from '@/components/icons';
import { DemoPost, postAuthor } from '@/utils/demo-posts';
import feed from '../LoggedInHome/index.module.scss';
import styles from './index.module.scss';

export default function NewsCard({
  post,
  sample = false,
}: {
  post: DemoPost;
  sample?: boolean;
}) {
  const { t } = useTranslation('common');
  const { authorName, authorAvatar } = postAuthor(post, t('社区用户'));
  const source = post.rssSource;
  const timestamp = source?.publishedAt || post.createTime;
  const date = timestamp ? new Date(timestamp * 1000) : null;
  return (
    <article className={feed.followCard}>
      <header className={feed.followAuthor}>
        {sample || source ? (
          <Article size={24} aria-hidden />
        ) : (
          <img src={authorAvatar} alt="" />
        )}
        <div>
          <strong>
            {sample ? t('新闻示例') : source?.name || authorName}
            {!source && !sample && post.official && <OfficialBadge />}
          </strong>
          {date && (
            <time className={styles.time} dateTime={date.toISOString()}>
              {date.toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </time>
          )}
        </div>
        {source && (
          <a
            className={styles.source}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('查看原文')} <ArrowSquareOut size={15} />
          </a>
        )}
      </header>
      <Link
        href={{ pathname: '/post/[id]', query: { id: post.id, from: '/news' } }}
        className={styles.story}
      >
        <div className={feed.followContent}>
          <h2>{post.title}</h2>
          {post.description && <p>{post.description}</p>}
          <span className={styles.tag}>{post.tag}</span>
        </div>
        {post.image &&
          (post.mediaType === 'video' ? (
            <video muted playsInline preload="metadata" src={post.image} />
          ) : (
            <img loading="lazy" src={post.image} alt="" />
          ))}
      </Link>
      <ArticleActions
        articleId={sample ? undefined : Number(post.id)}
        authorId={post.authorId}
        contentKey={post.id}
        showBlock={false}
      />
    </article>
  );
}
