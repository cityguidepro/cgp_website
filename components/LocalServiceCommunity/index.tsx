import { useEffect, useState } from 'react';
import Link from 'next/link';
import { article } from '@api';
import DockLayout from '@/components/Dock/Layout';
import EmptyState from '@/components/EmptyState';
import LocalServiceNav from '@/components/LocalServiceNav';
import styles from '@/styles/channels.module.scss';

export default function LocalServiceCommunity() {
  const [items, setItems] = useState<API.TArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    article
      .getArticleList({ limit: 30, content_kind: 'post', keyword: '装修' })
      .then((response) => {
        if (response.code === 0) setItems(response.data.article_list);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DockLayout>
      <div className={styles.channel}>
        <div className={styles.channelNav}>
          <LocalServiceNav />
        </div>
        <section className={styles.panel}>
          <h1 className={styles.title}>装修与本地服务帖子</h1>
          <p className={styles.subtle}>
            浏览社区成员分享的装修经验、报价参考和服务商评价。
          </p>
        </section>
        <section className={styles.newsList} style={{ marginTop: 24 }}>
          {items.map((item) => (
            <Link
              className={styles.news}
              href={`/post/${item.id}`}
              key={item.id}
            >
              {item.cover_pic_url && <img src={item.cover_pic_url} alt="" />}
              <div className={styles.newsBody}>
                <h2>{item.article_title}</h2>
                <p>{item.article_desc}</p>
                <small>{item.author_name || '社区用户'} · 装修经验</small>
              </div>
            </Link>
          ))}
          {!loading && items.length === 0 && (
            <EmptyState
              title="暂时没有装修帖子"
              description="发布装修经验、报价记录或服务商评价，帮助更多本地用户。"
              actionLabel="发布装修帖子"
              actionHref="/dock/publications/edit"
            />
          )}
        </section>
      </div>
    </DockLayout>
  );
}
