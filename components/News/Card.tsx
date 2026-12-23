import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';
import type { DemoPost } from '@/utils/demo-posts';
import feed from '../LoggedInHome/index.module.scss';
import styles from './index.module.scss';

export default function NewsCard({
  post,
  sample,
  from = '/news',
}: {
  post: DemoPost;
  sample?: boolean;
  from?: string;
}) {
  const { t, i18n } = useTranslation('common');
  const [now, setNow] = useState<number>();
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 15_000);
    return () => window.clearInterval(timer);
  }, []);
  const locale =
    i18n.language === 'tc' ? 'zh-TW' : i18n.language === 'en' ? 'en' : 'zh-CN';
  const sourceName = post.rssSource?.name.trim();
  const publishedAt = post.rssSource?.publishedAt || post.createTime;
  const originalDate = publishedAt ? new Date(publishedAt * 1000) : undefined;
  const dateLabel = originalDate
    ? new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'America/Vancouver',
      }).format(originalDate)
    : '';
  const elapsed =
    now !== undefined && originalDate
      ? Math.max(0, now - originalDate.getTime())
      : undefined;
  const label =
    elapsed === undefined || elapsed >= 86_400_000
      ? dateLabel
      : elapsed < 60_000
      ? locale === 'en'
        ? 'Just now'
        : locale === 'zh-TW'
        ? '剛剛'
        : '刚刚'
      : new Intl.RelativeTimeFormat(locale).format(
          elapsed < 3_600_000
            ? -Math.floor(elapsed / 60_000)
            : -Math.floor(elapsed / 3_600_000),
          elapsed < 3_600_000 ? 'minute' : 'hour',
        );
  return (
    <article className={feed.followCard}>
      <Link
        href={{ pathname: '/post/[id]', query: { id: post.id, from } }}
        className={styles.story}
      >
        <div className={feed.followContent}>
          <h2>{post.title}</h2>
          {post.description && <p>{post.description}</p>}
          <div className={styles.meta}>
            <span className={styles.tag}>
              {sample && t('新闻示例') + ' · '}
              {sourceName || post.tag}
              {sourceName &&
                post.tag &&
                post.tag !== '行业资讯' &&
                post.tag !== sourceName && <span className={styles.topicLabel}> · {post.tag}</span>}
            </span>
            {originalDate && (
              <time
                className={styles.timestamp}
                dateTime={originalDate.toISOString()}
              >
                {label}
              </time>
            )}
          </div>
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
