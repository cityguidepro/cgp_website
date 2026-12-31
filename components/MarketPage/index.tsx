import { CgpChoiceInput } from '@/shared/cgp/controls';
import EmptyState from '@/components/EmptyState';
import { AdColumns } from '@/components/News/AdRail';
import { FeedLoading, FeedError } from '@/components/FeedFeedback';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { useTranslation } from 'next-i18next';
import {
  Buildings,
  Car,
  GameController,
  Globe,
  Laptop,
  ShoppingBag,
  SoccerBall,
  TShirt,
  Wrench,
} from '@/components/icons';

import { PillTab, PillTabs } from '@/components/PillTabs';

import { marketProducts } from '@/utils/demo-listings';
import {
  MARKET_PRIMARY_CATEGORIES,
  marketSecondaryCategories,
  type MarketPrimaryCategory,
} from '@/utils/content-taxonomy';
import ArticleActions from '@/components/ArticleActions';
import usePublishedPosts from '@/hooks/usePublishedPosts';
import styles from './index.module.scss';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';

import SearchInput from '@/components/SearchInput';

const categoryIcons = [
  Car,
  ShoppingBag,
  Buildings,
  Globe,
  Laptop,
  Globe,
  GameController,
  TShirt,
  ShoppingBag,
  SoccerBall,
  GameController,
  Wrench,
  ShoppingBag,
];
const primaryCategories = MARKET_PRIMARY_CATEGORIES.map((label, index) => ({
  label,
  icon: categoryIcons[index],
}));

function ProductActions(props: React.ComponentProps<typeof ArticleActions>) {
  const { t } = useTranslation('common');
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <button type="button" className={styles.more} aria-label={t('更多')}
        aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <span aria-hidden="true">{expanded ? '×' : '•••'}</span>
      </button>
      <ArticleActions {...props} />
    </>
  );
}

export function MarketProductCard({
  product,
}: {
  product: (typeof marketProducts)[number];
}) {
  return (
    <article className={styles.card}>
      <div className={styles.priceRow}>
        <div>
          <strong>${product.price}</strong>
          <del>${product.oldPrice}</del>
          <span>包邮</span>
        </div>
        <mark>{product.condition}</mark>
      </div>
      <Link href={`/market/${product.id}`} className={styles.productLink}>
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
        <ArticleActions
          contentKey={`market-${product.id}`}
          compact
          mode="author"
        />
      </div>
      <ProductActions contentKey={`market-${product.id}`} compact />
    </article>
  );
}

export default function MarketPage() {
  const { t } = useTranslation('common');
  const [activePrimary, setActivePrimary] = useState<
    '全部' | MarketPrimaryCategory
  >('全部');
  const [activeSecondary, setActiveSecondary] = useState('全部');
  const [keyword, setKeyword] = useState('');
  const [onlyWithMedia, setOnlyWithMedia] = useState(false);
  const [query, setQuery] = useState('');
  const { posts: publishedProducts, loading, failed, retry } =
    usePublishedPosts('market', 40, undefined, query);
  const searching = loading || query !== keyword.trim();
  const sidebarExpanded = useSidebarExpanded();
  const visibleProducts = (DEMO_CONTENT_ENABLED ? marketProducts : []).filter(
    (product) =>
      (activePrimary === '全部' || product.category === activePrimary) &&
      (activeSecondary === '全部' || product.subcategory === activeSecondary) &&
      `${product.title}${product.description}`
        .toLowerCase()
        .includes(keyword.toLowerCase()),
  );
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(keyword.trim()), keyword ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [keyword]);
  const visiblePublished = publishedProducts.filter(
    (product) =>
      (activePrimary === '全部' || product.primaryCategory === activePrimary) &&
      (activeSecondary === '全部' ||
        product.secondaryCategory === activeSecondary) &&
      `${product.title}${product.description}`
        .toLowerCase()
        .includes(keyword.toLowerCase()) &&
      (!onlyWithMedia || Boolean(product.image)),
  );

  return (
    <div className={styles.shell}>
      <main
        className={`${styles.main} ${
          !sidebarExpanded ? styles.mainCollapsed : ''
        }`}
      >
        <div
          className={`${styles.categoryIcons} ${styles.marketCategories}`}
          aria-label={t('二手好物一级分类')}
        >
          {[
            { label: '全部' as const, icon: ShoppingBag },
            ...primaryCategories,
          ].map(({ label, icon: Icon }) => (
            <button
              type="button"
              key={label}
              onClick={() => {
                setActivePrimary(label);
                setActiveSecondary('全部');
              }}
              className={activePrimary === label ? styles.categoryActive : ''}
              aria-pressed={activePrimary === label}
            >
              <Icon size={22} aria-hidden="true" />
              <span>{t(label)}</span>
            </button>
          ))}
        </div>
        <div className={styles.filters}>
          <PillTabs label={t('二级分类')}>
            {(activePrimary === '全部'
              ? ['全部']
              : marketSecondaryCategories(activePrimary)
            ).map((label) => (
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
            <SearchInput
              value={keyword}
              onChange={setKeyword}
              loading={searching}
              placeholder={t('搜索标题或描述')}
              aria-label={t('搜索标题或描述')}
            />
            <label>
              <CgpChoiceInput
                type="checkbox"
                checked={onlyWithMedia}
                onChange={(event) => setOnlyWithMedia(event.target.checked)}
              />
              {t('只看有图')}
            </label>
          </div>
        </div>
        <AdColumns page="market">
        <div className={styles.products}>
          {visiblePublished.map((product) => (
            <article className={styles.card} key={`published-${product.id}`}>
              {product.price != null && <div className={styles.priceRow}><strong>${product.price}</strong></div>}
              <Link href={`/post/${product.id}`} className={styles.productLink}>
                <h2>{product.title}</h2>
                <p>{product.description}</p>
                {!product.image && <span className={styles.missing}><ShoppingBag size={36} /></span>}
                {product.image &&
                  (product.mediaType === 'video' ? (
                    <video
                      className={styles.productImage}
                      src={product.image}
                      controls
                    />
                  ) : (
                    <img
                      className={styles.productImage}
                      src={product.image}
                      alt={product.title}
                    />
                  ))}
              </Link>
              <div className={styles.author}>
                <Link
                  href={`/${product.authorDomain || 'user'}`}
                  className={styles.authorProfile}
                >
                  <img
                    src={product.authorAvatar || '/placeholder.svg'}
                    alt={product.authorName || '发布者'}
                  />
                  <strong>{product.authorName || 'CityGuidePro User'}</strong>
                </Link>
                <span>{product.secondaryCategory}</span>
                <ArticleActions
                  articleId={Number(product.id)}
                  authorId={product.authorId}
                  contentKey={product.id}
                  compact
                  mode="author"
                />
              </div>
              <ProductActions
                articleId={Number(product.id)}
                authorId={product.authorId}
                contentKey={product.id}
                compact
              />
            </article>
          ))}
          {searching && !DEMO_CONTENT_ENABLED && !publishedProducts.length && (
            <FeedLoading />
          )}
          {failed && !publishedProducts.length && !DEMO_CONTENT_ENABLED && (
            <FeedError retry={retry} />
          )}
          {!searching && !failed &&
            visiblePublished.length === 0 &&
            visibleProducts.length === 0 && (
              <EmptyState
                minimal
                icon={<ShoppingBag size={28} />}
                title={t('暂无该分类商品')}
                description={t('可以切换到其他分类继续浏览')}
              />
            )}
          {visibleProducts.map((product) => (
            <MarketProductCard key={product.id} product={product} />
          ))}
        </div>
        </AdColumns>
      </main>
    </div>
  );
}
