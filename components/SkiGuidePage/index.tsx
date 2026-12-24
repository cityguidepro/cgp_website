import { CourseRail, SkiRail } from './SkiRail';
import { filterLabels } from './filterLabels';
import Button from '@/components/Button';
import CourseDirectory from './CourseDirectory';
import ResortDirectory from './ResortDirectory';
import useSavedResorts from '@/hooks/useSavedResorts';
import sidebar from './Filters.module.scss';
import ResortCard from './ResortCard';
import { PillTabs, PillTab } from '@/components/PillTabs';
import { quickFilters, type QuickFilter } from '@/data/ski-guide';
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

import ArticleActions from '@/components/ArticleActions';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
import styles from '@/components/RealEstatePage/index.module.scss';
import EmptyState from '@/components/EmptyState';
import SearchInput from '@/components/SearchInput';
import SkiGuideNav from '@/components/SkiGuideNav';
import { RegionSelector, useRegion } from './RegionSelector';
import { matchesRegion } from '@/data/ski-regions';
import { CANADA_LOCATIONS } from '@/utils/canada-locations';

import { listing, recommended, type ResortInfo } from '@/data/public-resorts';
import {rentalProperties} from '@/data/ski-guide';

const resortFilters = {
  雪道总数: ['不限','30+','50+','100+'],
  筛选: ['默认排序','雪道从多到少','落差从大到小'],
};

const mlsFilters = {
  雪道类型: ['不限', '初级道', '中级道', '高级道'],
  价格: ['不限', '$80以下', '$80–$120', '$120以上'],
  雪区: ['不限', '1+ 雪区', '2+ 雪区', '3+ 雪区'],
  筛选: ['最新发布', '雪区从多到少', '价格从低到高'],
};

type Section = 'courses' | 'home' | 'resorts' | 'rent';
export function PropertyCard({
  property,
  rental = false,
  saved,
  onToggleSaved,
}: {
  property: (typeof rentalProperties)[number];
  rental?: boolean;
  saved: boolean;
  onToggleSaved: () => void;
}) {
  const { t } = useTranslation('common');
  return (
    <article className={styles.property}>
      <Link
        href={`/ski-guide/resorts/${property.id}`}
        className={styles.propertyDetailLink}
        aria-label={`查看 ${property.address} 雪场详情`}
      />
      <div className={styles.propertyImage}>
        <img src="/figma/real-estate/north-vancouver.jpg" alt="雪场示意图" />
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
        <p>{property.type} · {property.zones} 个雪区</p>
        <span>
          {rental
            ? '雪具租赁 · 示例'
            : '单日雪票 · 示例'}
        </span>
      </div>
      <ArticleActions
        contentKey={`ski-${property.id}`}
        compact
        mode="author"
      />
      <ArticleActions contentKey={`ski-${property.id}`} compact />
    </article>
  );
}

export default function SkiGuidePage({
  initialSection = 'home', catalog = [],
}: {
  initialSection?: Section; catalog?:ResortInfo[]|null;
}) {
  const router = useRouter();

  const { t } = useTranslation('common');
  const isEnglish = router.locale === 'en';
  const { saved, toggleSaved } = useSavedResorts();
  const [activeSection] = useState<Section>(initialSection);
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('Overall All');
  const [query, setQuery] = useState('');
  const [minTrails,setMinTrails]=useState(0);
  const [minDrop,setMinDrop]=useState(0);
  const [sortBy,setSortBy]=useState<'totalTrails'|'verticalDrop'|'beginnerPercentage'|''>('');
  const [nightSkiing, setNightSkiing] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string>
  >({});
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mapMode, setMapMode] = useState(false);
  const sidebarExpanded = useSidebarExpanded();
  const [activeProvince, setActiveProvince] = useState('BC');
  const region = useRegion(activeSection === 'resorts');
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
  useEffect(()=>setLocation(locationFromUrl),[locationFromUrl]);


  function resetFilters() {
    setQuery('');
    setMinTrails(0);
    setMinDrop(0);
    setNightSkiing(false);
    setQuickFilter('Overall All');
    setActiveDropdown(null);
  }
  const filterCount = [query.trim(),minTrails,minDrop,nightSkiing,quickFilter!=='Overall All'].filter(Boolean).length;
  const properties = (activeSection==='home' ? recommended(catalog ?? []) : catalog ?? []).map(listing);
  type Listing = (typeof properties)[number] | (typeof rentalProperties)[number];
  const activeProperties: Listing[] = activeSection === 'rent'
    ? (DEMO_CONTENT_ENABLED ? rentalProperties : []) : properties;
  const visibleProperties = activeProperties
    .filter((property) => {
      if (nightSkiing && !property.night) return false;
      if (activeSection === 'resorts') {
        if (quickFilter !== 'Overall All' && !property.features.includes(quickFilter)) return false;

        if (!matchesRegion(property, region.value)) return false;
      } else if (location && !property.address.includes(locationCity || location)) return false;
      if (!(property.address + ('nameZh' in property ? ' '+property.nameZh+' '+property.aliases.join(' ') : '')).toLowerCase().includes(query.trim().toLowerCase()))
        return false;
      if ('slug' in property) {
        if (activeSection==='resorts') return (property.totalTrails??0)>=minTrails && (property.verticalDrop??0)>=minDrop;
        return (property.totalTrails ?? 0) >= (parseInt(selectedFilters['雪道总数'],10)||0);
      }
      const selectedType = selectedFilters['雪道类型'];
      const selectedBedrooms = selectedFilters['雪区'];
      if (
        selectedType &&
        selectedType !== '不限' &&
        property.type !== selectedType
      )
        return false;
      const minimumBedrooms = selectedBedrooms
        ? Number(selectedBedrooms.charAt(0))
        : 0;
      return !minimumBedrooms || property.zones >= minimumBedrooms;
    })
    .sort((a, b) =>
      'slug' in a && 'slug' in b ? (
        sortBy ? (b[sortBy]??-1)-(a[sortBy]??-1) :
        selectedFilters['筛选']==='雪道从多到少' ? (b.totalTrails??-1)-(a.totalTrails??-1) :
        selectedFilters['筛选']==='落差从大到小' ? (b.verticalDrop??-1)-(a.verticalDrop??-1) : 0
      ) : 'slug' in a || 'slug' in b ? 0 : selectedFilters['筛选'] === '价格从低到高'
        ? a.numericPrice - b.numericPrice
        : selectedFilters['筛选']==='雪区从多到少'? b.zones-a.zones:b.id - a.id,
    );

  const propertyCard = (property: Listing) => 'slug' in property ? (
    <ResortCard key={property.slug} resort={property}
      saved={saved.includes(property.id)} onToggleSaved={() => toggleSaved(property.id)} />
  ) : (
    <PropertyCard
      key={property.id}
      property={property}
      rental={activeSection === 'rent'}
      saved={saved.includes(property.id)}
      onToggleSaved={() => toggleSaved(property.id)}
    />
  );

  if (catalog===null) return <div className={styles.shell}><SkiGuideNav/><p role="alert">雪场资料暂时无法加载。<button onClick={()=>window.location.reload()}>重试</button></p></div>;
  return (
    <div className={styles.shell}>
      <div
        className={`${styles.secondaryNav} ${
          sidebarExpanded ? styles.secondaryNavExpanded : ''
        }`}
      >
        <SkiGuideNav />
      </div>

      {activeSection === 'courses' ? (
        <main className={`${styles.main} ${styles.mlsMain} ${sidebarExpanded ? styles.mainExpanded : ''}`}>
          <CourseDirectory catalog={catalog} />
        </main>
      ) : activeSection !== 'home' ? (
        <main
          className={`${styles.main} ${styles.mlsMain} ${
            sidebarExpanded ? styles.mainExpanded : ''
          }`}
        >
          <div className={activeSection === 'resorts' ? sidebar.layout : undefined}>
          {activeSection === 'resorts' && (
            <button className={sidebar.mobile} type="button" aria-expanded={filtersOpen}
              onClick={()=>setFiltersOpen(!filtersOpen)}>
              {filtersOpen ? '收起筛选' : '筛选雪场'}{filterCount>0 && ' · '+filterCount}
            </button>
          )}
          <section className={activeSection === 'resorts' ? sidebar.panel : styles.mlsToolbar} data-open={filtersOpen}>
            {activeSection === 'resorts' && <header><h2>{isEnglish ? 'Filter resorts' : '筛选雪场'}</h2>
              <button type="button" disabled={!filterCount} onClick={resetFilters}>重置条件</button></header>}
            <div className={styles.mlsPrimaryFilters}>
              <SearchInput
                className={styles.mlsSearch}
                value={query}
                onChange={setQuery}
                
                placeholder={
                  activeSection === 'rent'
                    ? t('搜索雪场或租赁点')
                    : t('搜索雪场、城市或省份')
                }
                aria-label={t('搜索雪场')}
              />
              {activeSection === 'resorts' ? (
                <RegionSelector region={region} english={isEnglish}
                  open={activeDropdown === '位置'}
                  toggle={(open)=>setActiveDropdown(open ? '位置' : null)}
                  items={activeProperties}/>
              ) : (<div className={styles.filterDropdown}>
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
                              {t('全部雪场')}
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
              )}
              {activeSection === 'resorts' ? <>
                <fieldset className={sidebar.range}>
                  <legend>雪道数量</legend>
                  {[0,30,50,100].map(n=><label key={n}>
                    <input type="radio" name="trails" checked={minTrails===n} onChange={()=>setMinTrails(n)}/>
                    {n ? n+' 条以上' : '不限'}
                  </label>)}
                </fieldset>
                <fieldset className={sidebar.range}>
                  <legend>垂直落差</legend>
                  {[0,300,500,1000].map(n=><label key={n}>
                    <input type="radio" name="drop" checked={minDrop===n} onChange={()=>setMinDrop(n)}/>
                    {n ? n+' 米以上' : '不限'}
                  </label>)}
                </fieldset>
                <label className={sidebar.night}><input type="checkbox" checked={nightSkiing}
                  onChange={e=>setNightSkiing(e.target.checked)}/>提供夜滑</label>
              </> : Object.entries(mlsFilters)
                .map(([label, options]) => (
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
              {activeSection !== 'resorts' && <button
                type="button"
                className={nightSkiing ? styles.filterSelected : ''}
                onClick={() => setNightSkiing((value) => !value)}
              >
                <span className={styles.checkbox} /> {t('提供夜滑')}
              </button>}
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
          <div className={activeSection === 'resorts' ? sidebar.results : undefined}>
            {activeSection === 'resorts' && (
              <div className={sidebar.chips}>
              <PillTabs label={isEnglish ? 'Quick Filters' : '快捷筛选'}>
                {quickFilters.map(filter => (
                  <PillTab key={filter} active={quickFilter === filter}
                    onClick={() => {
                      setActiveDropdown(null);
                      setQuickFilter(filter);
                    }}>
                    {isEnglish ? filter : filterLabels[filter]}
                  </PillTab>
                ))}
              </PillTabs>
              </div>
            )}


          <div className={activeSection==='resorts'?sidebar.toolbar:undefined}>
          <p className={styles.resultCount} aria-live="polite">
            {t('找到')}{' '}
            <strong>
              {visibleProperties.length}
            </strong>{' '}
            {activeSection === 'rent' ? t('个租赁点') : t('个雪场')}
          </p>
          {activeSection==='resorts' && <>
            {filterCount>0 && <button type="button" onClick={resetFilters}>清除条件 ({filterCount})</button>}
            <select aria-label="雪场排序" value={sortBy} onChange={e=>setSortBy(e.target.value as typeof sortBy)}>
              <option value="">默认排序</option>
              <option value="totalTrails">雪道从多到少</option>
              <option value="verticalDrop">落差从大到小</option>
              <option value="beginnerPercentage">初级雪道占比优先</option>
            </select>
          </>}
          </div>
          {mapMode && (activeSection !== 'resorts' || visibleProperties.length>0) ? (
            <section className={styles.mapView} aria-label="雪场地图模式">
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
                  {'slug' in property ? property.name : property.price}
                </button>
              ))}
            </section>
          ) : activeSection === 'resorts' && visibleProperties.length > 0 ? (
            <ResortDirectory
              items={visibleProperties.filter((item): item is (typeof properties)[number] => 'slug' in item)}
              saved={saved}
              toggleSaved={toggleSaved}
            />
          ) : (
            <section className={activeSection === 'resorts' ? sidebar.empty : styles.mlsGrid}>
              {visibleProperties.length === 0 &&
                 (
                  <EmptyState
                    title="没有匹配的雪场"
                    description="请调整关键词或筛选条件。"
                  />
                )}
              {activeSection==='resorts' && !visibleProperties.length &&
                <button type="button" onClick={()=>{resetFilters();region.select('CA');}}>查看加拿大全部雪场</button>}
              {visibleProperties.map(propertyCard)}
            </section>
          )}
          </div>
          </div>
        </main>
      ) : (
        <main
          className={`${styles.main} ${
            sidebarExpanded ? styles.mainExpanded : ''
          }`}
        >
          <section className={styles.searchSection}>
            <h1>{t('探索加拿大雪场')}</h1>
            <div className={styles.searchBox}>
              <div className={styles.searchRow}>
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  
                  placeholder={t('搜索雪场、城市或省份')}
                  aria-label={t('搜索雪场')}
                />
                <Button type="button" filled onClick={() => setActiveDropdown(null)}>
                  {t('搜索')}
                </Button>
              </div>
              <div className={styles.searchFilters}>
                {Object.entries(resortFilters).map(([label, options]) => (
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

          <>
            {
              visibleProperties.length === 0 && (
                <EmptyState
                  compact
                  title="没有匹配的雪场"
                  description="请调整关键词或筛选条件。"
                  actionLabel="清除筛选"
                  actionHref="/ski-guide"
                />
              )}
            {visibleProperties.length > 0 && (
              <SkiRail title="推荐雪场" href="/ski-guide/resorts/">{visibleProperties.map(propertyCard)}</SkiRail>
            )}
            <CourseRail items={properties}/>
          </>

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
                href={`/ski-guide/resorts?location=${activeProvince}`}
                className={styles.allLocation}
              >
                <strong>{selectedProvince.en} 全省</strong>
                <span>查看全部 雪场</span>
              </Link>
              {selectedProvince.cities.map(({ en, zh }) => (
                <Link
                  href={`/ski-guide/resorts?location=${encodeURIComponent(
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
        </main>
      )}
    </div>
  );
}
