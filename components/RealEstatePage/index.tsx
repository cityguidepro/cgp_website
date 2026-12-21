import Button from '@/components/Button';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import { useTranslation } from 'next-i18next';
import {
  CaretDown,
  Heart,
  ListBullets,
  MapPin,
  MapTrifold,
} from '@/components/icons';

import { article } from '@api';
import { articleToDemoPost } from '@/utils/article-post';
import ArticleActions from '@/components/ArticleActions';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import type { DemoPost } from '@/utils/demo-posts';
import styles from './index.module.scss';
import EmptyState from '@/components/EmptyState';
import SearchInput from '@/components/SearchInput';
import RealEstateNav from '@/components/RealEstateNav';
import { CANADA_LOCATIONS } from '@/utils/canada-locations';

export const properties = Array.from({ length: 6 }, (_, index) => ({
  id: index + 1,
  price: index % 2 ? '$1,398,000' : '$1,225,000',
  address:
    index % 2
      ? '1208 W 16th Avenue Vancouver, BC'
      : '49-10233 River Drive Richmond, BC',
  type: index % 3 === 0 ? '独立屋' : index % 3 === 1 ? '联排别墅' : '公寓',
  bedrooms: (index % 3) + 1,
  numericPrice: index % 2 ? 1398000 : 1225000,
}));

const rentalProperties = Array.from({ length: 6 }, (_, index) => ({
  id: index + 101,
  price: index % 2 ? '$3,200/月' : '$2,650/月',
  address:
    index % 2
      ? '688 Abbott Street Vancouver, BC'
      : '8288 Lansdowne Road Richmond, BC',
  type: index % 2 ? '公寓' : '联排别墅',
  bedrooms: (index % 3) + 1,
  numericPrice: index % 2 ? 3200 : 2650,
}));

const mlsFilters = {
  房型: ['不限', '独立屋', '联排别墅', '公寓'],
  价格: ['不限', '$80万以下', '$80万–$120万', '$120万以上'],
  卧室: ['不限', '1+ 卧室', '2+ 卧室', '3+ 卧室'],
  筛选: ['最新发布', '面积从大到小', '价格从低到高'],
};

type Section = 'home' | 'mls' | 'rent';
export function PropertyCard({
  property,
  rental = false,
  saved,
  onToggleSaved,
}: {
  property: (typeof properties)[number];
  rental?: boolean;
  saved: boolean;
  onToggleSaved: () => void;
}) {
  const { t } = useTranslation('common');
  return (
    <article className={styles.property}>
      <Link
        href={`/real-estate/${property.id}`}
        className={styles.propertyDetailLink}
        aria-label={`查看 ${property.address} 房源详情`}
      />
      <div className={styles.propertyImage}>
        <img src="/figma/real-estate/property.jpg" alt="房源室内照片" />
        <span>● • • •</span>
      </div>
      <div className={styles.propertyBody}>
        <div className={styles.propertyPrice}>
          <strong>{property.price}</strong>
          <button type="button" onClick={() => onToggleSaved()}>
            <Heart size={17} weight={saved ? 'fill' : 'regular'} />
            {saved ? t('已收藏') : t('收藏')}
          </button>
        </div>
        <p>{property.address}</p>
        <p>3 bed · 3 bath · 1410 sqft</p>
        <span>
          {rental
            ? '整租 · 可入住 · 12个月起租'
            : 'MLS® Number: R2561492　· 20 days'}
        </span>
      </div>
      <ArticleActions
        contentKey={`property-${property.id}`}
        compact
        mode="author"
      />
      <ArticleActions contentKey={`property-${property.id}`} compact />
    </article>
  );
}

export default function RealEstatePage({
  initialSection = 'home',
}: {
  initialSection?: Section;
}) {
  const router = useRouter();

  const { t } = useTranslation('common');
  const isEnglish = router.locale === 'en';
  const [saved, setSaved] = useState<number[]>([]);
  const [activeSection] = useState<Section>(initialSection);
  const [query, setQuery] = useState('');
  const [openHouse, setOpenHouse] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string>
  >({});
  const [mapMode, setMapMode] = useState(false);
  const sidebarExpanded = useSidebarExpanded();
  const [publishedProperties, setPublishedProperties] = useState<DemoPost[]>(
    [],
  );
  const [searching, setSearching] = useState(false);
  const [activeProvince, setActiveProvince] = useState('BC');
  const locationFromUrl =
    typeof router.query.location === 'string' ? router.query.location : '';
  const [location, setLocation] = useState(locationFromUrl);
  const [locationProvinceCode, setLocationProvinceCode] = useState(
    location.split(':')[0] || 'BC',
  );
  const selectedProvince =
    CANADA_LOCATIONS.find((item) => item.code === activeProvince) ||
    CANADA_LOCATIONS[0];
  const locationCity = location.includes(':')
    ? location.split(':').slice(1).join(':')
    : '';
  const locationProvince = CANADA_LOCATIONS.find(
    (item) => item.code === location.split(':')[0],
  );
  const matchesFilters = (property: DemoPost) => {
    const details = property.propertyDetails || {};
    const type = String(details.style || details.property_type || '');
    const bedrooms = Number(details.bedrooms || 0);
    const price = Number(property.price || details.price || 0);
    const selectedType = selectedFilters['房型'];
    const selectedPrice = selectedFilters['价格'];
    const selectedBedrooms = selectedFilters['卧室'];
    if (selectedType && selectedType !== '不限' && !type.includes(selectedType))
      return false;
    if (selectedPrice === '$80万以下' && price >= 800000) return false;
    if (selectedPrice === '$80万–$120万' && (price < 800000 || price > 1200000))
      return false;
    if (selectedPrice === '$120万以上' && price <= 1200000) return false;
    const minimumBedrooms = selectedBedrooms
      ? Number(selectedBedrooms.charAt(0))
      : 0;
    if (minimumBedrooms && bedrooms < minimumBedrooms) return false;
    return true;
  };
  const sortPublished = (items: DemoPost[]) =>
    [...items].sort((a, b) => {
      if (selectedFilters['筛选'] === '价格从低到高')
        return Number(a.price || 0) - Number(b.price || 0);
      if (selectedFilters['筛选'] === '面积从大到小')
        return (
          Number(b.propertyDetails?.floor_area || 0) -
          Number(a.propertyDetails?.floor_area || 0)
        );
      return Number(b.createTime || 0) - Number(a.createTime || 0);
    });
  const filteredPublishedProperties = sortPublished(
    publishedProperties.filter((property) => {
      if (!matchesFilters(property)) return false;
      if (!location) return true;
      const text = `${property.title} ${property.description}`.toLowerCase();
      if (locationCity) return text.includes(locationCity.toLowerCase());
      return (
        !locationProvince ||
        text.includes(locationProvince.code.toLowerCase()) ||
        text.includes(locationProvince.en.toLowerCase())
      );
    }),
  );
  useEffect(() => {
    if (locationFromUrl) setLocation(locationFromUrl);
  }, [locationFromUrl]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearching(true);
      article
        .getArticleList({
          limit: 40,
          content_kind: 'property',
          keyword: query.trim() || undefined,
        })
        .then((response) => {
          if (response.code === 0)
            setPublishedProperties(
              response.data.article_list.map(articleToDemoPost),
            );
        })
        .catch(() => setPublishedProperties([]))
        .finally(() => setSearching(false));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  const toggleSaved = (id: number) =>
    setSaved(
      saved.includes(id)
        ? saved.filter((savedId) => savedId !== id)
        : [...saved, id],
    );

  const activeProperties = DEMO_CONTENT_ENABLED
    ? activeSection === 'rent'
      ? rentalProperties
      : properties
    : [];
  const visibleProperties = activeProperties
    .filter((property) => {
      const selectedType = selectedFilters['房型'];
      const selectedPrice = selectedFilters['价格'];
      const selectedBedrooms = selectedFilters['卧室'];
      if (!property.address.toLowerCase().includes(query.trim().toLowerCase()))
        return false;
      if (
        selectedType &&
        selectedType !== '不限' &&
        property.type !== selectedType
      )
        return false;
      if (
        activeSection !== 'rent' &&
        selectedPrice === '$80万以下' &&
        property.numericPrice >= 800000
      )
        return false;
      if (
        activeSection !== 'rent' &&
        selectedPrice === '$80万–$120万' &&
        (property.numericPrice < 800000 || property.numericPrice > 1200000)
      )
        return false;
      if (
        activeSection !== 'rent' &&
        selectedPrice === '$120万以上' &&
        property.numericPrice <= 1200000
      )
        return false;
      const minimumBedrooms = selectedBedrooms
        ? Number(selectedBedrooms.charAt(0))
        : 0;
      return !minimumBedrooms || property.bedrooms >= minimumBedrooms;
    })
    .sort((a, b) =>
      selectedFilters['筛选'] === '价格从低到高'
        ? a.numericPrice - b.numericPrice
        : b.id - a.id,
    );

  const propertyCard = (property: (typeof properties)[number]) => (
    <PropertyCard
      key={property.id}
      property={property}
      rental={activeSection === 'rent'}
      saved={saved.includes(property.id)}
      onToggleSaved={() => toggleSaved(property.id)}
    />
  );

  return (
    <div className={styles.shell}>
      <div
        className={`${styles.secondaryNav} ${
          sidebarExpanded ? styles.secondaryNavExpanded : ''
        }`}
      >
        <RealEstateNav />
      </div>

      {activeSection !== 'home' ? (
        <main
          className={`${styles.main} ${styles.mlsMain} ${
            sidebarExpanded ? styles.mainExpanded : ''
          }`}
        >
          <section className={styles.mlsToolbar}>
            <div className={styles.mlsPrimaryFilters}>
              <SearchInput
                className={styles.mlsSearch}
                value={query}
                onChange={setQuery}
                loading={searching}
                placeholder={
                  activeSection === 'rent'
                    ? t('输入社区或地址')
                    : t('城市、地址、邮编或 MLS® #')
                }
                aria-label={t('搜索房源')}
              />
              <div className={styles.filterDropdown}>
                <button
                  type="button"
                  className={location ? styles.filterSelected : ''}
                  onClick={() =>
                    setActiveDropdown(activeDropdown === '位置' ? null : '位置')
                  }
                >
                  {locationCity ||
                    (locationProvince &&
                      (isEnglish
                        ? locationProvince.en
                        : locationProvince.zh)) ||
                    t('位置')}{' '}
                  <CaretDown size={15} />
                </button>
                {activeDropdown === '位置' && (
                  <div
                    className={`${styles.dropdownMenu} ${styles.locationMenu}`}
                  >
                    <div className={styles.provinceColumn}>
                      <button
                        type="button"
                        onClick={() => {
                          setLocation('');
                          setActiveDropdown(null);
                          router.replace({
                            pathname: router.pathname,
                            query: {},
                          });
                        }}
                      >
                        {t('加拿大全部地区')}
                      </button>
                      {CANADA_LOCATIONS.map((province) => (
                        <button
                          type="button"
                          key={province.code}
                          className={
                            locationProvinceCode === province.code
                              ? styles.menuActive
                              : ''
                          }
                          onClick={() => setLocationProvinceCode(province.code)}
                        >
                          {isEnglish ? province.en : province.zh}
                          {!isEnglish && <small>{province.en}</small>}
                        </button>
                      ))}
                    </div>
                    <div className={styles.cityColumn}>
                      {(() => {
                        const province =
                          CANADA_LOCATIONS.find(
                            (item) => item.code === locationProvinceCode,
                          ) || CANADA_LOCATIONS[0];
                        return (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setLocation(province.code);
                                setActiveDropdown(null);
                                router.replace({
                                  pathname: router.pathname,
                                  query: { location: province.code },
                                });
                              }}
                            >
                              {isEnglish ? province.en : province.zh}{' '}
                              {t('全部房源')}
                            </button>
                            {province.cities.map((city) => (
                              <button
                                type="button"
                                key={city.en}
                                onClick={() => {
                                  const value = `${province.code}:${city.en}`;
                                  setLocation(value);
                                  setActiveDropdown(null);
                                  router.replace({
                                    pathname: router.pathname,
                                    query: { location: value },
                                  });
                                }}
                              >
                                {isEnglish ? city.en : city.zh}
                                {!isEnglish && <small>{city.en}</small>}
                              </button>
                            ))}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
              {Object.entries(mlsFilters).map(([label, options]) => (
                <div className={styles.filterDropdown} key={label}>
                  <button
                    type="button"
                    className={
                      selectedFilters[label] &&
                      selectedFilters[label] !== '不限'
                        ? styles.filterSelected
                        : ''
                    }
                    onClick={() =>
                      setActiveDropdown(activeDropdown === label ? null : label)
                    }
                  >
                    {t(selectedFilters[label] || label)}
                    <CaretDown size={15} />
                  </button>
                  {activeDropdown === label && (
                    <div className={styles.dropdownMenu}>
                      {options.map((option) => (
                        <button
                          type="button"
                          key={option}
                          onClick={() => {
                            setSelectedFilters((value) => ({
                              ...value,
                              [label]: option,
                            }));
                            setActiveDropdown(null);
                          }}
                        >
                          {t(option)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <button
                type="button"
                className={openHouse ? styles.filterSelected : ''}
                onClick={() => setOpenHouse((value) => !value)}
              >
                <span className={styles.checkbox} /> {t('开放看房')}
              </button>
              <button
                type="button"
                className={`${styles.mapButton} ${
                  mapMode ? styles.filterSelected : ''
                }`}
                onClick={() => setMapMode((value) => !value)}
              >
                {mapMode ? <ListBullets size={20} /> : <MapTrifold size={20} />}
                {mapMode ? t('列表') : t('地图')}
              </button>
            </div>
          </section>

          <p className={styles.resultCount}>
            {t('找到')}{' '}
            <strong>
              {visibleProperties.length + filteredPublishedProperties.length}
            </strong>{' '}
            {activeSection === 'rent' ? t('套出租房源') : t('套房源')}
          </p>
          {mapMode ? (
            <section className={styles.mapView} aria-label="房源地图模式">
              <div className={styles.mapRoadOne} />
              <div className={styles.mapRoadTwo} />
              <span className={styles.mapWater}>Fraser River</span>
              {visibleProperties.map((property, index) => (
                <button
                  type="button"
                  className={styles.mapMarker}
                  style={{
                    left: `${18 + ((index * 17) % 68)}%`,
                    top: `${20 + ((index * 23) % 58)}%`,
                  }}
                  key={property.id}
                  title={property.address}
                >
                  <MapPin size={18} weight="fill" />
                  {property.price.replace(',000', 'K')}
                </button>
              ))}
            </section>
          ) : (
            <section className={styles.mlsGrid}>
              {filteredPublishedProperties.map((property) => (
                <article
                  className={styles.publishedProperty}
                  key={`search-${property.id}`}
                >
                  <Link href={`/real-estate/${property.id}`}>
                    {property.image && (
                      <img src={property.image} alt={property.title} />
                    )}
                    <div>
                      <strong>{property.title}</strong>
                      <p>{property.description}</p>
                      <span>#{property.tag}</span>
                    </div>
                  </Link>
                  <ArticleActions
                    articleId={Number(property.id)}
                    authorId={property.authorId}
                    contentKey={property.id}
                    compact
                  />
                </article>
              ))}
              {visibleProperties.length === 0 &&
                filteredPublishedProperties.length === 0 && (
                  <EmptyState
                    title="没有匹配的房源"
                    description="请调整关键词、价格、房型或区域筛选条件。"
                  />
                )}
              {visibleProperties.map(propertyCard)}
            </section>
          )}
        </main>
      ) : (
        <main
          className={`${styles.main} ${
            sidebarExpanded ? styles.mainExpanded : ''
          }`}
        >
          <section className={styles.searchSection}>
            <h1>{t('更好的找房体验')}</h1>
            <div className={styles.searchBox}>
              <div className={styles.searchRow}>
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  loading={searching}
                  placeholder={t('城市、地址、邮编或 MLS® #')}
                  aria-label={t('搜索房源')}
                />
                <Button type="button" filled onClick={() => setActiveDropdown(null)}>
                  {t('搜索')}
                </Button>
              </div>
              <div className={styles.searchFilters}>
                {Object.entries(mlsFilters).map(([label, options]) => (
                  <div className={styles.filterDropdown} key={label}>
                    <button
                      type="button"
                      className={
                        selectedFilters[label] &&
                        selectedFilters[label] !== '不限'
                          ? styles.filterSelected
                          : ''
                      }
                      onClick={() =>
                        setActiveDropdown(
                          activeDropdown === label ? null : label,
                        )
                      }
                      aria-expanded={activeDropdown === label}
                    >
                      {t(selectedFilters[label] || label)}
                      <CaretDown size={15} />
                    </button>
                    {activeDropdown === label && (
                      <div className={styles.dropdownMenu}>
                        {options.map((option) => (
                          <button
                            type="button"
                            key={option}
                            className={
                              selectedFilters[label] === option
                                ? styles.menuActive
                                : ''
                            }
                            onClick={() => {
                              setSelectedFilters((value) => ({
                                ...value,
                                [label]: option,
                              }));
                              setActiveDropdown(null);
                            }}
                          >
                            {t(option)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className={styles.listings}>
            <h2>{t('推荐房源')}</h2>
            {filteredPublishedProperties.length === 0 &&
              visibleProperties.length === 0 && (
                <EmptyState
                  compact
                  title="没有匹配的房源"
                  description="请调整关键词、房型、价格或卧室筛选条件。"
                  actionLabel="清除筛选"
                  actionHref="/real-estate"
                />
              )}
            {filteredPublishedProperties.length > 0 && (
              <div className={styles.publishedGrid}>
                {filteredPublishedProperties.map((property) => (
                  <div className={styles.publishedProperty} key={property.id}>
                    <Link href={`/real-estate/${property.id}`}>
                      {property.image && (
                        <img src={property.image} alt={property.title} />
                      )}
                      <div>
                        <strong>{property.title}</strong>
                        <p>{property.description}</p>
                        <span>#{property.tag}</span>
                      </div>
                    </Link>
                    <ArticleActions
                      articleId={Number(property.id)}
                      authorId={property.authorId}
                      contentKey={property.id}
                      compact
                    />
                  </div>
                ))}
              </div>
            )}
            {DEMO_CONTENT_ENABLED && (
              <div className={styles.grid}>{properties.map(propertyCard)}</div>
            )}
          </section>

          <section className={styles.citySection}>
            <h2>{t('热门城市')}</h2>
            <Link
              href="/real-estate/mls?location=BC%3ANorth%20Vancouver"
              className={styles.cityHero}
            >
              <img
                src="/figma/real-estate/north-vancouver.jpg"
                alt="North Vancouver"
              />
              <div>
                <strong>North Vancouver</strong>
                <span>北温哥华</span>
              </div>
            </Link>
          </section>
          <section className={styles.allCities}>
            <h2>{t('全部城市')}</h2>
            <div className={styles.provinces}>
              {CANADA_LOCATIONS.map((province) => (
                <button
                  key={province.code}
                  className={
                    activeProvince === province.code
                      ? styles.provinceActive
                      : ''
                  }
                  onClick={() => setActiveProvince(province.code)}
                >
                  {province.en}
                  <br />
                  <small>{province.zh}</small>
                </button>
              ))}
            </div>
            <div className={styles.cities}>
              <Link
                href={`/real-estate/mls?location=${activeProvince}`}
                className={styles.allLocation}
              >
                <strong>{selectedProvince.en} 全省</strong>
                <span>查看全部 MLS 房源</span>
              </Link>
              {selectedProvince.cities.map(({ en, zh }) => (
                <Link
                  href={`/real-estate/mls?location=${encodeURIComponent(
                    `${activeProvince}:${en}`,
                  )}`}
                  key={en}
                >
                  <strong>{en}</strong>
                  <span>{zh}</span>
                </Link>
              ))}
            </div>
          </section>
          <footer className={styles.disclaimer}>
            <h2>版权声明</h2>
            <p>
              {DEMO_CONTENT_ENABLED
                ? '本地预览可包含演示房源。'
                : '房源信息以实际发布来源为准。'}
            </p>
            <p>
              The REALTOR® trademark is controlled by The Canadian Real Estate
              Association (CREA). Demo listing data shown on this page is not an
              active real-estate listing.
            </p>
          </footer>
        </main>
      )}
    </div>
  );
}
