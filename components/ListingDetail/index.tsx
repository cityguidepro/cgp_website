import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { useTranslation } from 'next-i18next';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  BookmarkSimple,
  Buildings,
  CaretLeft,
  CaretRight,
  CalendarBlank,
  ChatCircle,
  GameController,
  HouseLine,
  MapPin,
  PlusCircle,
  ShoppingBag,
  Sliders,
  UserSquare,
  Users,
  Wrench,
} from '@phosphor-icons/react';
import Logo from '@/components/Logo';
import TopbarActions from '@/components/TopbarActions';
import ContentTag from '@/components/ContentTag';
import { marketProducts, palActivities } from '@/utils/demo-listings';
import { userAtom } from '@/utils/store';
import { accountLink } from '@/utils/account-navigation';
import styles from './index.module.scss';

export default function ListingDetail({ kind }: { kind: 'pal' | 'market' }) {
  const router = useRouter();
  const user = useAtomValue(userAtom);
  const loggedIn = Boolean(user?.id);
  const { t } = useTranslation('common');
  const [joined, setJoined] = useState(false);
  const [saved, setSaved] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const id = Array.isArray(router.query.id)
    ? router.query.id[0]
    : router.query.id;
  const activity =
    palActivities.find((item) => item.id === id) ?? palActivities[0];
  const product =
    marketProducts.find((item) => String(item.id) === id) ?? marketProducts[0];
  const activeHref = kind === 'pal' ? '/pal' : '/market';

  return (
    <div className={styles.shell}>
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
        <nav>
          <Link href="/explore">
            <HouseLine size={22} />
            {t('首页')}
          </Link>
          <Link href="/pal" className={kind === 'pal' ? styles.active : ''}>
            <GameController size={22} />
            {t('找搭子')}
          </Link>
          <Link
            href="/market"
            className={kind === 'market' ? styles.active : ''}
          >
            <ShoppingBag size={22} />
            {t('二手好物')}
          </Link>
          <Link href="/real-estate">
            <Buildings size={22} />
            {t('地产')}
          </Link>
          <Link href="/local-service">
            <Wrench size={22} />
            {t('本地服务')}
          </Link>
          <Link href="/docs"><BookOpen size={22} />{t('文档')}</Link>
        </nav>
        <Link href="/dock/publications/edit" className={styles.create}>
          <PlusCircle size={22} />
          {t('创建帖子')}
        </Link>
        <nav className={styles.accountNav}>
          <Link href={accountLink(loggedIn, '/dock/notifications')}>
            <Bell size={22} />
            {t('通知')}
          </Link>
          <Link href={accountLink(loggedIn, '/dock/settings/profile')}>
            <Sliders size={22} />
            {t('设置')}
          </Link>
          <Link href={accountLink(loggedIn, `/${user?.domain || user?.nickname || 'vincent'}`)}>
            <UserSquare size={22} />
            {t('个人主页')}
          </Link>
        </nav>
        <button
          type="button"
          className={styles.sidebarToggle}
          onClick={() => setSidebarExpanded((value) => !value)}
          aria-label={sidebarExpanded ? '折叠侧边栏' : '展开侧边栏'}
        >
          {sidebarExpanded ? <CaretLeft size={16} /> : <CaretRight size={16} />}
        </button>
      </aside>

      <main
        className={`${styles.main} ${
          !sidebarExpanded ? styles.mainCollapsed : ''
        }`}
      >
        <Link href={activeHref} className={styles.back}>
          <ArrowLeft size={18} />
          {kind === 'pal' ? t('返回找搭子') : t('返回二手好物')}
        </Link>
        {kind === 'pal' ? (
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
        ) : (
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
              <button type="button" onClick={() => setSaved((value) => !value)}>
                <BookmarkSimple size={19} weight={saved ? 'fill' : 'regular'} />
                {saved ? t('已收藏') : t('收藏')}
              </button>
              <button type="button" className={styles.primaryAction}>
                <ChatCircle size={19} />
                {t('联系卖家')}
              </button>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
