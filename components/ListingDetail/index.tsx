import Contact from '@/components/ListingDetail/Contact';
import Button from '@/components/Button';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';

import { useTranslation } from 'next-i18next';
import {
  BookmarkSimple,
  CalendarBlank,
  ChatCircle,
  MapPin,
  Users,
} from '@/components/icons';

import ContentTag from '@/components/ContentTag';
import { marketProducts, palActivities } from '@/utils/demo-listings';

import EmptyState from '@/components/EmptyState';
import styles from './index.module.scss';

export default function ListingDetail({ kind }: { kind: 'pal' | 'market' }) {
  const router = useRouter();

  const { t } = useTranslation('common');
  const [joined, setJoined] = useState(false);
  const [saved, setSaved] = useState(false);
  const sidebarExpanded = useSidebarExpanded();
  const id = Array.isArray(router.query.id)
    ? router.query.id[0]
    : router.query.id;
  const activity = palActivities.find((item) => item.id === id);
  const product = marketProducts.find((item) => String(item.id) === id);
  if ((!activity && kind === 'pal') || (!product && kind === 'market'))
    return (
      <EmptyState
        title="找不到该内容"
        actionLabel="返回列表"
        actionHref={kind === 'pal' ? '/pal' : '/market'}
      />
    );

  return (
    <div className={styles.shell}>
      <main
        className={`${styles.main} ${
          !sidebarExpanded ? styles.mainCollapsed : ''
        }`}
      >
        {kind === 'pal' && activity ? (
          <article className={styles.detailCard}>
            <ContentTag className={styles.badge}>
              {activity.category}
            </ContentTag>
            <h1>{activity.title}</h1>
            <div className={styles.author}>
              <Link href={`/${activity.authorDomain}`}>
                <img
                  src={
                    activity.authorDomain === 'alex'
                      ? '/figma/pal/avatar-2.png'
                      : '/figma/pal/avatar-1.png'
                  }
                  alt={activity.authorName}
                />
              </Link>
              <div>
                <Link href={`/${activity.authorDomain}`}>
                  <strong>{activity.authorName}</strong>
                </Link>
                <span>1小时前发布</span>
              </div>
            </div>
            <p className={styles.description}>{activity.description}</p>
            <div className={styles.infoBox}>
              <p>
                <CalendarBlank size={20} />
                <span>
                  <small>时间</small>
                  {activity.date}
                </span>
              </p>
              <p>
                <MapPin size={20} />
                <span>
                  <small>地点</small>
                  {activity.location}
                </span>
              </p>
              <p>
                <Users size={20} />
                <span>
                  <small>参与人数</small>5 / 8 人
                </span>
              </p>
            </div>
            <section className={styles.copy}>
              <h2>{t('活动说明')}</h2>
              <p>
                希望认识兴趣相近的新朋友。请准时到达，报名后可以在评论区与发起人确认具体安排。
              </p>
              <p>这是 MVP 演示活动，请勿在公开评论中留下敏感个人信息。</p>
            </section>
            <button
              type="button"
              className={styles.primaryAction}
              onClick={() => setJoined((value) => !value)}
            >
              {joined ? t('已报名 · 取消报名') : t('我要参加')}
            </button>
          </article>
        ) : product ? (
          <article className={styles.detailCard}>
            <div className={styles.marketGallery}>
              <img src="/figma/market/iphone.jpg" alt={product.title} />
              <span>1 / 3</span>
            </div>
            <div className={styles.marketTitle}>
              <div>
                <strong>${product.price}</strong>
                <del>${product.oldPrice}</del>
              </div>
              <span>{product.condition}</span>
            </div>
            <h1>{product.title}</h1>
            <div className={styles.author}>
              <Link href={`/${product.authorDomain}`}>
                <img
                  src={
                    product.authorDomain === 'alex'
                      ? '/figma/pal/avatar-2.png'
                      : '/figma/market/avatar.png'
                  }
                  alt={product.authorName}
                />
              </Link>
              <div>
                <Link href={`/${product.authorDomain}`}>
                  <strong>{product.authorName}</strong>
                </Link>
                <span>1小时前发布 · Vancouver</span>
              </div>
            </div>
            <section className={styles.copy}>
              <h2>{t('商品描述')}</h2>
              <p>{product.description}</p>
              <p>支持本地当面验货，交易时间和地点请通过站内消息确认。</p>
            </section>
            <div className={styles.marketActions}>
              <Button type="button" onClick={() => setSaved((value) => !value)}>
                <BookmarkSimple size={19} weight={saved ? 'fill' : 'regular'} />
                {saved ? t('已收藏') : t('收藏')}
              </Button>
              <Button filled type="button" className={styles.primaryAction} onClick={() => void router.push("/" + product.authorDomain)}>
                <ChatCircle size={19} />
                {t('联系卖家')}
              </Button>
            </div>
          </article>
        ) : null}
      </main>
      <Contact seller={kind === 'market'} profile={kind === 'market' ? product?.authorDomain : activity?.authorDomain} />
    </div>
  );
}
