import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';
import { useTranslation } from 'next-i18next';
import {
  Bell,
  BookOpen,
  Buildings,
  Car,
  CaretLeft,
  CaretRight,
  GameController,
  Globe,
  HouseLine,
  Laptop,
  PlusCircle,
  ShoppingBag,
  Sliders,
  SoccerBall,
  TShirt,
  UserSquare,
  Wrench,
} from '@phosphor-icons/react';
import Logo from '@/components/Logo';
import TopbarActions from '@/components/TopbarActions';
import { PillTab, PillTabs } from '@/components/PillTabs';
import { userAtom } from '@/utils/store';
import { marketProducts } from '@/utils/demo-listings';
import {
  MARKET_PRIMARY_CATEGORIES,
  marketSecondaryCategories,
  type MarketPrimaryCategory,
} from '@/utils/content-taxonomy';
import ArticleActions from '@/components/ArticleActions';
import { article } from '@api';
import { articleToDemoPost } from '@/utils/article-post';
import type { DemoPost } from '@/utils/demo-posts';
import styles from './index.module.scss';
import LegalFooterLinks from '@/components/LegalFooterLinks';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import { accountLink } from '@/utils/account-navigation';
import SearchInput from '@/components/SearchInput';

const categoryIcons = [Car, ShoppingBag, Buildings, Globe, Laptop, Globe, GameController, TShirt, ShoppingBag, SoccerBall, GameController, Wrench, ShoppingBag];
const primaryCategories = MARKET_PRIMARY_CATEGORIES.map((label, index) => ({ label, icon: categoryIcons[index] }));

export default function MarketPage() {
  const user = useAtomValue(userAtom);
  const loggedIn = Boolean(user?.id);
  const { t } = useTranslation('common');
  const [activePrimary, setActivePrimary] = useState<'全部' | MarketPrimaryCategory>('全部');
  const [activeSecondary, setActiveSecondary] = useState('全部');
  const [keyword, setKeyword] = useState('');
  const [onlyWithMedia, setOnlyWithMedia] = useState(false);
  const [publishedProducts, setPublishedProducts] = useState<DemoPost[]>([]);
  const [searching, setSearching] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const visibleProducts = (DEMO_CONTENT_ENABLED ? marketProducts : []).filter(
    (product) =>
      (activePrimary === '全部' || product.category === activePrimary) &&
      (activeSecondary === '全部' ||
        product.subcategory === activeSecondary) &&
      `${product.title}${product.description}`.toLowerCase().includes(keyword.toLowerCase()),
  );
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearching(true);
      article.getArticleList({ limit: 40, content_kind: 'market', keyword: keyword.trim() || undefined })
      .then((response) => {
        if (response.code === 0) setPublishedProducts(response.data.article_list.map(articleToDemoPost));
      })
      .catch(() => setPublishedProducts([]))
      .finally(() => setSearching(false));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [keyword]);
  const visiblePublished = publishedProducts.filter((product) =>
    (activePrimary === '全部' || product.primaryCategory === activePrimary) &&
    (activeSecondary === '全部' || product.secondaryCategory === activeSecondary) &&
    `${product.title}${product.description}`.toLowerCase().includes(keyword.toLowerCase()) &&
    (!onlyWithMedia || Boolean(product.image)),
  );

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
          <Link href="/pal">
            <GameController size={22} />
            {t('找搭子')}
          </Link>
          <Link href="/market" className={styles.active}>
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
        <div className={styles.categoryIcons} aria-label="二手好物一级分类">
          {[{ label: '全部' as const, icon: ShoppingBag }, ...primaryCategories].map(({ label, icon: Icon }) => (
            <button
              type="button"
              key={label}
              onClick={() => {
                setActivePrimary(label);
                setActiveSecondary('全部');
              }}
              className={
                activePrimary === label ? styles.categoryActive : ''
              }
              aria-pressed={activePrimary === label}
            >
              <Icon size={25} weight="fill" />
              <span>{t(label)}</span>
            </button>
          ))}
        </div>
        <div className={styles.filters}>
          <PillTabs label={`${activePrimary}二级分类`}>
            {(activePrimary === '全部' ? ['全部'] : marketSecondaryCategories(activePrimary)).map((label) => (
              <PillTab
                key={label}
                onClick={() => setActiveSecondary(label)}
                active={activeSecondary === label}
                variant="soft"
              >
                {t(label)}
              </PillTab>
            ))}
          </PillTabs>
          <div className={styles.filterControls}>
            <SearchInput value={keyword} onChange={setKeyword} loading={searching} placeholder={t('搜索标题或描述')} aria-label={t('搜索标题或描述')} />
            <label><input type="checkbox" checked={onlyWithMedia} onChange={(event) => setOnlyWithMedia(event.target.checked)} />{t('只看有图')}</label>
          </div>
        </div>
        <div className={styles.products}>
          {visiblePublished.map((product) => (
            <article className={styles.card} key={`published-${product.id}`}>
              <Link href={`/post/${product.id}`} className={styles.productLink}>
                <h2>{product.title}</h2>
                <p>{product.description}</p>
                {product.image && (product.mediaType === 'video' ? <video className={styles.productImage} src={product.image} controls /> : <img className={styles.productImage} src={product.image} alt={product.title} />)}
              </Link>
              <div className={styles.author}>
                <Link href={`/${product.authorDomain || 'user'}`} className={styles.authorProfile}>
                  <img src={product.authorAvatar || '/placeholder.svg'} alt={product.authorName || '发布者'} />
                  <strong>{product.authorName || 'CityGuidePro User'}</strong>
                </Link>
                <span>{product.secondaryCategory}</span>
                <ArticleActions articleId={Number(product.id)} authorId={product.authorId} contentKey={product.id} compact mode="author" />
              </div>
              <ArticleActions articleId={Number(product.id)} authorId={product.authorId} contentKey={product.id} compact />
            </article>
          ))}
          {visiblePublished.length === 0 && visibleProducts.length === 0 && (
            <div className={styles.empty}>
              <ShoppingBag size={28} />
              <strong>{t('暂无该分类商品')}</strong>
              <span>{t('可以切换到其他分类继续浏览')}</span>
            </div>
          )}
          {visibleProducts.map((product) => (
            <article className={styles.card} key={product.id}>
              <div className={styles.priceRow}>
                <div>
                  <strong>${product.price}</strong>
                  <del>${product.oldPrice}</del>
                  <span>包邮</span>
                </div>
                <mark>{product.condition}</mark>
              </div>
              <Link
                href={`/market/${product.id}`}
                className={styles.productLink}
              >
                <h2>{product.title}</h2>
                <p>{product.description}</p>
                <img
                  className={styles.productImage}
                  src="/figma/market/iphone.jpg"
                  alt={product.title}
                />
              </Link>
              <div className={styles.author}>
                <Link
                  href={`/${product.authorDomain}`}
                  className={styles.authorProfile}
                >
                  <img
                    src={
                      product.authorDomain === 'alex'
                        ? '/figma/pal/avatar-2.png'
                        : '/figma/market/avatar.png'
                    }
                    alt={product.authorName}
                  />
                  <strong>{product.authorName}</strong>
                </Link>
                <span>1小时前</span>
                <ArticleActions contentKey={`market-${product.id}`} compact mode="author" />
              </div>
              <ArticleActions contentKey={`market-${product.id}`} compact />
            </article>
          ))}
        </div>
        <LegalFooterLinks />
      </main>
    </div>
  );
}
