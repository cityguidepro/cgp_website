import { RegionSelector } from '@/components/SkiGuidePage/RegionSelector';
import { regionLabel } from '@/data/ski-regions';
import ChapterCard from '@/components/SkiLearn/ChapterCard';
import detail from '@/components/ResortDetail/index.module.scss';
import SectionLinks from '@/components/PillTabs/SectionLinks';
import useGuideSections from '@/hooks/useGuideSections';
import nav from '@/components/SecondaryNav/index.module.scss';
import Breadcrumbs from '@/components/Dock/Breadcrumbs';
import Card from '@/components/Card';
import EmptyState from '@/components/EmptyState';
import SearchInput from '@/components/SearchInput';
import { PillTab, PillTabs } from '@/components/PillTabs';
import {
  CgpButton,
  CgpButtonLink,
  CgpNativeSelect,
  CgpSelect,
  CgpChoice,
} from '@/shared/cgp/controls';
import layout from '@/components/SkiGuidePage/Filters.module.scss';
import card from '@/components/SkiGuidePage/ResortCard.module.scss';
import reader from '@/components/SkiLearn/learn.module.scss';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import {
  Tent,
  MapPin,
  BookOpen,
  ShareNetwork,
  SlidersHorizontal,
  ArrowRight,
} from '@/components/icons';
import DockLayout from '@/components/Dock/Layout';
import SecondaryNav from '@/components/SecondaryNav';
import GuideReader from '@/components/SkiLearn/GuideReader';
import PageNavigation from '@/components/PageNavigation';
import css from './guide.module.scss';

const base = '/camping-guide',
  directory = base + '/campgrounds',
  learn = base + '/learn';
const styles: Record<string, string> = {
  tent: '帐篷',
  car: '自驾',
  rv: '房车',
  winter: '冬季露营',
};
const amenities = {
  shower: '淋浴',
  toilet: '洗手间',
  power: '电力接驳',
  water: '饮用水',
  playground: '游乐场',
};
type Amenity = keyof typeof amenities;
const keys = Object.keys(amenities) as Amenity[];
type Entry = {
  title: string;
  titleZh?: string;
  slug: string;
  summary: string;
  cover?: string;
  coverAlt?: string;
  photoSource?: string;
  credit?: string;
  sourceUrl: string;
  verifiedAt: string;
};
type Camp = Entry &
  Record<Amenity, 'supported' | 'unsupported' | 'unknown'> & {
    park: Entry & { region: string; city: string; category: string; province?: string };
    styles?: string;
    reservationMode?: string;
    totalSites?: number;
    bookingUrl: string;
    access?: string;
    zones?: string;
    fees?: string;
    season?: string;
    facilities?: string;
    rules?: string;
    reservations?: string;
  };
type Block = {
  type: string;
  text?: string;
  children?: Block[];
  fields?: { url?: string };
};
type Article = Entry & {
  relatedCamp?: { slug: string; title: string };
  content: { root: Block };
};
type Section = Entry & { articles: Article[] };
export type Props = {
  parts: string[];
  data: { overview: Entry | null; camps: Camp[]; sections: Section[] } | null;
};
const tags = (c: Camp) =>
  c.styles
    ?.split(',')
    .map((s) => s.trim())
    .filter(Boolean) || [];
function Cover({ item }: { item: Entry }) {
  const { t } = useTranslation('common');
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  const credit = item.credit?.replace(/公园风景|营地实景/g, (word) => t(word));
  return item.cover && item.credit ? (
    <figure>
      <Image
        unoptimized
        width={900}
        height={600}
        src={item.cover}
        alt={item.coverAlt || item.title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
      <figcaption>
        {item.photoSource?.startsWith('https://') ? (
          <a href={item.photoSource} target="_blank" rel="noopener noreferrer">
            {credit} ↗
          </a>
        ) : (
          credit
        )}
      </figcaption>
    </figure>
  ) : null;
}
function Source({ item }: { item: Article }) {
  const { t } = useTranslation('common');
  return (
    <p>
      {!item.content.root.children?.some((b) =>
        b.children?.some((n) => n.fields?.url === item.sourceUrl),
      ) && (
        <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
          {t('查看原始资料')} ↗
        </a>
      )}{' '}
      {t('核实于')} {item.verifiedAt?.slice(0, 10)}
    </p>
  );
}
function campProvince(camp: Camp) {
  return camp.park.province || 'BC';
}

function campCities(camp: Camp) {
  return (camp.park.city || '').split(/[、,]/).map((city) => city.trim()).filter(Boolean);
}

function matchesCampLocation(camp: Camp, location: string) {
  if (!location || location === 'CA') return true;
  const [province, kind, place] = location.split(':');
  if (campProvince(camp) !== province) return false;
  if (kind === 'area') return camp.park.region === place;
  if (kind === 'city') return campCities(camp).includes(place);
  return !kind;
}

function Directory({ camps, home }: { camps: Camp[]; home: boolean }) {
  const { t } = useTranslation('common');
  const router = useRouter();
  const [filters, setFilters] = useState(router.query);
  useEffect(() => {
    setFilters(router.query);
  }, [router.query]);
  const read = (key: string) => String(filters[key] || '');
  const [q, style, sort] = ['q', 'style', 'sort'].map(read);
  const legacyRegion = read('region');
  const location = read('location') || (legacyRegion ? 'BC:area:' + legacyRegion : 'CA');
  const [regionOpen, setRegionOpen] = useState(false);
  const english = router.locale === 'en';
  const selected = keys.filter((k) => read('amenities').split(',').includes(k));
  function update(key: string, value: string) {
    const { parts, ...query } = filters;
    if (key === 'location') delete query.region;
    if (value) query[key] = value;
    else delete query[key];
    setFilters(query);
    void router.replace({ pathname: directory, query }, undefined, {
      shallow: !home,
      scroll: false,
    });
  }
  const matches = camps.filter(
    (c) =>
      matchesCampLocation(c, location) &&
      (!read('category') || c.park.category === read('category')) &&
      (!read('reservation') || c.reservationMode === read('reservation')) &&
      (!style || tags(c).includes(style)) &&
      selected.every((k) => c[k] === 'supported') &&
      [c.title, c.titleZh, c.park.title, c.park.city, c.summary]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (sort === 'name') matches.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'size')
    matches.sort((a, b) => (b.totalSites ?? -1) - (a.totalSites ?? -1));
  const [open, setOpen] = useState(false);
  const count =
    [q.trim(), location !== 'CA', style, read('category'), read('reservation')].filter(
      Boolean,
    ).length + selected.length;
  function reset() {
    setRegionOpen(false);
    setFilters({});
    void router.replace(directory, undefined, { shallow: true, scroll: false });
  }
  const cards = matches.length ? (
    <section className={layout.directory} aria-label={t('营地列表')}>
      {matches.slice(0, home ? 3 : undefined).map((c) => (
        <Card key={c.slug} variant="media" className={card.card}>
          <CampPhoto camp={c} />
          <div className={card.body}>
            <div className={card.location}>
              <MapPin size={14} />
              {c.park.city}, {campProvince(c)} · {t(c.park.category)}
            </div>
            <h2>
              <Link href={directory + '/' + c.slug}>{c.title}</Link>
            </h2>
            <small>{c.park.title}</small>
            <p>{c.summary}</p>
            <div className={card.tags}>
              {tags(c).map((k) => (
                <span key={k}>{t(styles[k] || k)}</span>
              ))}
            </div>
            <footer className={card.shortcuts}>
              <small>
                {c.totalSites
                  ? c.totalSites + ' ' + t('个营位')
                  : t('营位数待核实')}
              </small>
              <Link
                className={css.shortcut}
                href={directory + '/' + c.slug + '#fees'}
              >
                {t('费用与预约')} <ArrowRight size={16} />
              </Link>
            </footer>
          </div>
        </Card>
      ))}
    </section>
  ) : (
    <EmptyState
      title={camps.length ? t('没有符合条件的营地') : t('暂无已发布的营地')}
      description={
        camps.length
          ? t('请调整地区、露营方式或设施条件。')
          : t('营地资料正在审核中。')
      }
      icon={<Tent size={28} />}
    />
  );
  const chips = (
    <div className={layout.chips}>
      <PillTabs label={t('露营方式')}>
        {Object.entries({ '': '全部', ...styles }).map(([key, label]) => (
          <PillTab
            key={key}
            active={style === key}
            href={home ? directory + (key ? '?style=' + key : '') : undefined}
            onClick={home ? undefined : () => update('style', key)}
          >
            {t(String(label))}
          </PillTab>
        ))}
      </PillTabs>
    </div>
  );
  if (home)
    return (
      <>
        <div className={reader.page}>
          <h2 className={reader.moduleHeading}>{t('探索营地')}</h2>
        </div>
        {chips}
        {cards}
      </>
    );
  const options = (label: string, values: string[]) => [
    { label, value: '' },
    ...Array.from(new Set(values.filter(Boolean))).map((value) => ({
      value,
      label: t(
        value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      ),
    })),
  ];
  return (
    <div className={layout.layout}>
      <div className={css.mobile}>
        <CgpButton
          variant="plain"
          aria-controls="camp-filters"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <SlidersHorizontal size={18} />
          {t(open ? '收起筛选' : '筛选营地')}
          {count ? ' (' + count + ')' : ''}
        </CgpButton>
      </div>
      <section className={layout.panel} id="camp-filters" data-open={open}>
        <header>
          <h2>{t('筛选营地')}</h2>
          <CgpButton
            variant="plain"
            size="sm"
            disabled={!count && !sort}
            onClick={reset}
          >
            {t('重置条件')}
          </CgpButton>
        </header>
        <div className={css.filters}>
          <SearchInput
            aria-label={t('搜索营地')}
            placeholder={t('营地、公园或城市')}
            value={q}
            onChange={(v) => update('q', v)}
          />
          <RegionSelector
            region={{ value: location, select: (key) => update('location', key === 'CA' ? '' : key) }}
            english={english}
            open={regionOpen}
            toggle={setRegionOpen}
            catalog={{
              areas: (code) => Array.from(new Set(camps
                .filter((camp) => campProvince(camp) === code && camp.park.region)
                .map((camp) => code + ':area:' + camp.park.region))),
              cities: (code) => Array.from(new Set(camps
                .filter((camp) => campProvince(camp) === code)
                .flatMap(campCities)
                .map((city) => code + ':city:' + city))),
              label: (key) => {
                const [code, kind, name] = key.split(':');
                if (kind === 'area') return t(name.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()));
                if (kind === 'city') return t(regionLabel(code + ':' + name, english));
                return english ? regionLabel(key, true) : t(regionLabel(key, false));
              },
              count: (key) => camps.filter((camp) => matchesCampLocation(camp, key)).length,
            }}
          />
          <CgpSelect
            label={t('管理类型')}
            options={options(
              t('所有管理类型'),
              camps.map((c) => c.park.category),
            )}
            value={read('category')}
            onChange={(v) => update('category', v)}
          />
          <CgpSelect
            label={t('预约方式')}
            options={[
              { value: '', label: t('所有预约方式') },
              { value: 'available', label: t('接受预约') },
              { value: 'mixed', label: t('混合方式') },
              { value: 'first_come', label: t('先到先得') },
            ]}
            value={read('reservation')}
            onChange={(v) => update('reservation', v)}
          />
          <fieldset className={css.facilities}>
            <legend>{t('营地设施')}</legend>
            {keys.map((k) => (
              <CgpChoice
                key={k}
                label={t(amenities[k])}
                type="checkbox"
                checked={selected.includes(k)}
                onChange={(e) =>
                  update(
                    'amenities',
                    (e.target.checked
                      ? [...selected, k]
                      : selected.filter((x) => x !== k)
                    ).join(','),
                  )
                }
              />
            ))}
          </fieldset>
        </div>
      </section>
      <div className={layout.results}>
        {chips}
        <div className={layout.toolbar}>
          <p role="status">{t('营地数量', { count: matches.length })}</p>
          {count > 0 && (
            <CgpButton size="sm" variant="plain" onClick={reset}>
              {t('清除条件')} ({count})
            </CgpButton>
          )}
          <CgpNativeSelect
            aria-label={t('排序')}
            value={sort}
            onChange={(e) => update('sort', e.target.value)}
          >
            <option value="">{t('默认排序')}</option>
            <option value="name">{t('名称 A–Z')}</option>
            <option value="size">{t('营位数从多到少')}</option>
          </CgpNativeSelect>
        </div>
        {cards}
      </div>
    </div>
  );
}
const sections = [
  ['overview', '概览', 'Overview'],
  ['sites', '营位与分区', 'Campsites'],
  ['facilities', '营地设施', 'Facilities'],
  ['season', '开放季节', 'Operating Season'],
  ['fees', '费用与预约', 'Fees & Reservations'],
  ['travel', '交通', 'Getting Here'],
  ['rules', '规则与安全', 'Rules & Safety'],
] as const;
const sectionKeys = sections.map(([key]) => key);
function CampPhoto({ camp, hero = false }: { camp: Camp; hero?: boolean }) {
  const { t } = useTranslation('common');
  const [failed, setFailed] = useState(false);
  if (!camp.cover || !camp.credit || failed) return null;
  const photo = (
    <Image
      src={camp.cover}
      width={1200}
      height={800}
      priority={hero}
      unoptimized
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      alt={camp.coverAlt || camp.title}
    />
  );
  if (!hero)
    return (
      <div className={card.cover}>
        {photo}
        <span>
          {camp.credit.replace(/公园风景|营地实景/g, (word) => t(word))}
        </span>
      </div>
    );
  return (
    <>
      {photo}
      <div data-photo-credit>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={camp.photoSource || camp.sourceUrl}
        >
          {camp.credit.replace(/公园风景|营地实景/g, (word) => t(word))} ↗
        </a>
      </div>
    </>
  );
}
function Detail({ camp: c, camps }: { camp: Camp; camps: Camp[] }) {
  const { t } = useTranslation('common');
  const router = useRouter();
  const active = useGuideSections(sectionKeys, router.query.tab);
  const [message, setMessage] = useState('');
  const others = camps
    .filter((x) => x.slug !== c.slug)
    .sort(
      (a, b) =>
        Number(b.park.slug === c.park.slug) -
        Number(a.park.slug === c.park.slug),
    )
    .slice(0, 5);
  const out = (href: string, title: string) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {t(title)} ↗
    </a>
  );
  const official = out(c.park.sourceUrl, '公园官网');
  const book = out(c.bookingUrl, '官方查询与预约');
  const status = (k: Amenity) =>
    c[k] === 'supported'
      ? t('有')
      : c[k] === 'unsupported'
      ? t('无')
      : t('待核实');
  async function share() {
    try {
      if (navigator.share)
        await navigator.share({ title: c.title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        setMessage(t('链接已复制'));
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError')
        setMessage(t('请复制浏览器地址栏中的链接'));
    }
  }
  const panels = {
    overview: (
      <>
        <p>{c.summary}</p>
        <p>
          {c.park.title} · {c.park.city}, BC
        </p>
        <div className={detail.tags}>
          <span>{t(c.park.category)}</span>
          {tags(c).map((k) => (
            <span key={k}>{t(styles[k] || k)}</span>
          ))}
        </div>
        <small>
          {t('资料核实于')} {c.verifiedAt?.slice(0, 10)}
        </small>
        <div className={detail.links}>{out(c.sourceUrl, '查看资料来源')}</div>
      </>
    ),
    sites: (
      <>
        <p>
          {c.zones ||
            (c.totalSites
              ? c.totalSites + ' ' + t('个营位')
              : t('请查询官方营位图。'))}
        </p>
        <div className={detail.links}>
          {out(c.bookingUrl, '查看营位图与类型')}
        </div>
      </>
    ),
    facilities: (
      <>
        <div className={detail.tags}>
          {keys.map((k) => (
            <span key={k}>
              {t(amenities[k])} · {status(k)}
            </span>
          ))}
        </div>
        <p>{c.facilities || t('具体设施请查看公园官网。')}</p>
        <div className={detail.links}>{out(c.sourceUrl, '设施说明')}</div>
      </>
    ),
    season: (
      <>
        <p>{c.season || t('当前营季日期待核实，请按出行日期查询。')}</p>
        <p>{t('营季日期不代表当天开放或仍有空位。')}</p>
        <div className={detail.links}>{out(c.sourceUrl, '官方运营日期')}</div>
      </>
    ),
    fees: (
      <>
        <p>{c.fees || t('请在官方预约平台查询适用费率。')}</p>
        {c.reservations && <p>{c.reservations}</p>}
        <div className={detail.links}>{book}</div>
      </>
    ),
    travel: (
      <>
        <p>
          {c.park.title} · {c.park.city}, BC
        </p>
        {c.access && <p>{c.access}</p>}
        <div className={detail.links}>
          {out(c.park.sourceUrl, '官方地图与交通')}
        </div>
      </>
    ),
    rules: (
      <>
        <p>{c.rules || t('出发前请核对公园最新公告、营火限制和供水情况。')}</p>
        <div className={detail.links}>
          {out(c.park.sourceUrl, '公园规则与公告')}
        </div>
      </>
    ),
  };
  return (
    <>
      <header className={detail.hero}>
        <CampPhoto camp={c} hero />
        <div className={detail.identity}>
          <div>
            <MapPin size={16} />
            {c.park.city}, BC
          </div>
          <h1>{c.title}</h1>
          <p>{c.park.title}</p>
        </div>
        <div className={detail.actions}>
          <button type="button" onClick={share}>
            <ShareNetwork size={17} />
            {t('分享')}
          </button>
          <span role="status">{message}</span>
        </div>
      </header>
      <div className={detail.metrics}>
        {[
          [c.totalSites ?? '—', '营位总数'],
          [status('shower'), '淋浴'],
          [status('power'), '电力接驳'],
          [status('playground'), '游乐场'],
        ].map(([value, label]) => (
          <div key={label}>
            <strong>{value}</strong>
            {t(String(label))}
          </div>
        ))}
      </div>
      <SectionLinks
        className={detail.tabs}
        label={t('营地详情')}
        items={sections.map(([key, zh, en]) => ({
          href: '#' + key,
          title: router.locale === 'en' ? en : t(zh),
          active: active === key,
        }))}
      />
      <div className={detail.columns}>
        <div className={detail.sections}>
          {sections.map(([key, zh, en]) => (
            <section className={detail.panel} key={key} id={key} tabIndex={-1}>
              <h2>
                {router.locale === 'en' ? (
                  en
                ) : (
                  <>
                    {t(zh)} <small lang="en">{en}</small>
                  </>
                )}
              </h2>
              {panels[key]}
            </section>
          ))}
        </div>
        <aside>
          <section className={detail.panel}>
            <h3>
              {t('出行信息')}{' '}
              {router.locale !== 'en' && (
                <small lang="en">Visitor Information</small>
              )}
            </h3>
            <p>{c.park.city}, BC</p>
            <small>{t('开放情况请查阅官方公告')}</small>
            <div className={detail.shortcuts}>
              {book}
              {official}
            </div>
          </section>
          <section className={detail.panel}>
            <h3>
              {t('其他营地')}{' '}
              {router.locale !== 'en' && (
                <small lang="en">Other Campgrounds</small>
              )}
            </h3>
            {others.map((x) => (
              <Link
                className={detail.other}
                href={directory + '/' + x.slug}
                key={x.slug}
              >
                {x.title}
                <span>›</span>
              </Link>
            ))}
            <Link className={detail.other} href={directory}>
              {t('全部营地')}
              <span>→</span>
            </Link>
          </section>
        </aside>
      </div>
    </>
  );
}
function Body({ node, anchor }: { node: Block; anchor?: string }) {
  const children = node.children?.map((n, i) => (
    <Body
      node={n}
      key={i}
      anchor={node.type === 'root' ? 'topic-' + i : undefined}
    />
  ));
  switch (node.type) {
    case 'text':
      return <>{node.text}</>;
    case 'heading':
      return <h2 id={anchor}>{children}</h2>;
    case 'paragraph':
      return <p>{children}</p>;
    case 'list':
      return <ul>{children}</ul>;
    case 'listitem':
      return <li>{children}</li>;
    case 'linebreak':
      return <br />;
    case 'link':
      if (node.fields?.url?.startsWith('https://'))
        return (
          <a href={node.fields.url} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        );
  }
  return <>{children}</>;
}
function Learn({
  sections,
  section,
  article,
}: {
  sections: Section[];
  section?: Section;
  article?: Article;
}) {
  const { t } = useTranslation('common');
  if (!sections.length)
    return (
      <EmptyState
        title={t('暂无已发布的露营知识文章')}
        icon={<BookOpen size={28} />}
      />
    );
  if (!section || !article)
    return (
      <div className={reader.grid + ' ' + reader.chapterGrid}>
        {sections.map((s) => (
          <ChapterCard
            key={s.slug}
            slug={s.slug}
            title={s.titleZh || s.title}
            summary={s.summary}
            prefix={<BookOpen size={18} />}
            articles={s.articles.map((a) => ({
              title: a.titleZh || a.title,
              summary: a.summary,
              href: learn + '/' + s.slug + '/' + a.slug,
            }))}
          />
        ))}
      </div>
    );
  const all = sections.flatMap((s) =>
    s.articles.map((post) => ({
      post,
      url: learn + '/' + s.slug + '/' + post.slug,
    })),
  );
  const index = all.findIndex((x) => x.post === article);
  const related =
    all.find(
      (x, i) =>
        Math.abs(i - index) > 1 &&
        x.post.relatedCamp?.slug &&
        x.post.relatedCamp.slug === article?.relatedCamp?.slug,
    ) ||
    all.find(
      (x, i) => Math.abs(i - index) > 1 && !section.articles.includes(x.post),
    );
  const headings = article?.content.root.children?.flatMap((n, i) =>
    n.type === 'heading'
      ? [{ id: 'topic-' + i, label: n.children?.map((c) => c.text).join('') }]
      : [],
  );
  const destination = (item: (typeof all)[number] | undefined) =>
    item && { title: item.post.titleZh || item.post.title, href: item.url };
  return (
    <GuideReader
      slug={article.slug}
      label={t('章节目录')}
      groups={sections.map((s) => ({
        id: s.slug,
        title: s.titleZh || s.title,
        items: s.articles.map((a) => ({
          id: a.slug,
          title: a.titleZh || a.title,
          href: learn + '/' + s.slug + '/' + a.slug,
          current: a === article,
        })),
      }))}
      headings={headings?.map((h) => (
        <a key={h.id} href={'#' + h.id}>
          {h.label}
        </a>
      ))}
    >
      <article key={article.slug}>
        <header>
          <small>
            {article.titleZh && article.titleZh !== article.title
              ? article.title
              : t('入门 · 约 2 分钟')}
          </small>
          <h1>{article.titleZh || article.title}</h1>
        </header>
        <p>{article.summary}</p>
        {article.cover && <Cover item={article} />}
        <Body node={article.content.root} />
        <Source item={article} />
        {related && (
          <p>
            <Link href={related.url}>
              {t('延伸阅读')} · {related.post.titleZh || related.post.title}
            </Link>
          </p>
        )}
        {article.relatedCamp && (
          <Link href={directory + '/' + article.relatedCamp.slug}>
            {t('相关营地')} · {article.relatedCamp.title}
          </Link>
        )}

        <footer>
          <Link href={learn + '/#chapter-' + section.slug}>
            {t('本章目录')}
          </Link>
          <Link href={directory}>{t('浏览营地')} →</Link>
        </footer>
      </article>
      <PageNavigation
        label={t('章节翻页')}
        previous={destination(all[index - 1])}
        next={destination(all[index + 1])}
      />
    </GuideReader>
  );
}
export default function Guide({ parts, data }: Props) {
  const { t } = useTranslation('common');
  const [page, slug, post] = parts;
  const camp =
    page === 'campgrounds'
      ? data?.camps.find((c) => c.slug === slug)
      : undefined;
  const section =
    page === 'learn' ? data?.sections.find((c) => c.slug === slug) : undefined;
  const article = section?.articles.find((a) => a.slug === post);
  const title =
    camp?.title ||
    article?.titleZh ||
    article?.title ||
    section?.titleZh ||
    section?.title ||
    (page ? t(page === 'learn' ? '露营知识' : '营地') : t('露营指南'));
  const path = [base, ...parts].join('/');
  return (
    <DockLayout>
      <Head>
        <title>{title} | CityGuidePro</title>
        <link rel="canonical" href={'https://cityguidepro.ca' + path + '/'} />
        <meta
          name="description"
          content={
            camp?.summary ||
            article?.summary ||
            section?.summary ||
            data?.overview?.summary ||
            title
          }
        />
        {!data && <meta name="robots" content="noindex" />}
      </Head>
      <SecondaryNav
        items={[
          [base, t('露营指南')],
          [directory, t('营地')],
          [learn, t('露营知识')],
        ]}
        activePath={page ? base + '/' + page : base}
        ariaLabel={t('露营指南')}
        isActive={(href, current) => href === current}
      />
      <div
        className={
          camp ? detail.page : page === 'learn' ? reader.page : undefined
        }
      >
        {slug && (
          <div className={page === 'learn' ? reader.trail : nav.trail}>
            <Breadcrumbs
              title={title}
              ancestors={[
                {
                  href: base + '/' + page,
                  label: t(page === 'learn' ? '露营知识' : '营地'),
                },
                ...(article && section
                  ? [
                      {
                        href: learn + '/#chapter-' + section.slug,
                        label: section.titleZh || section.title,
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        )}
        {page === 'campgrounds' && !slug && (
          <h1 className="sr-only">{title}</h1>
        )}
        {page === 'learn' && !article && (
          <header>
            <h1>{title}</h1>
          </header>
        )}
        {!data ? (
          <p role="alert">
            {t('露营资料暂时无法加载。')}
            <CgpButton onClick={() => location.reload()}>{t('重试')}</CgpButton>
          </p>
        ) : !page ? (
          <>
            <div className={reader.page}>
              <header>
                <h1>{title}</h1>
                <p>{data.overview?.summary}</p>
              </header>
            </div>
            <div className={css.controls}>
              <CgpButtonLink href={directory}>
                <Tent size={18} /> {t('浏览全部营地')}
              </CgpButtonLink>
              <CgpButtonLink variant="plain" href={learn}>
                <BookOpen size={18} /> {t('露营知识')}
              </CgpButtonLink>
            </div>
            <Directory camps={data.camps} home />
            <div className={reader.page}>
              <h2 className={reader.moduleHeading}>{t('露营知识')}</h2>
              <Learn sections={data.sections} />
            </div>
          </>
        ) : page === 'learn' ? (
          <Learn sections={data.sections} section={section} article={article} />
        ) : camp ? (
          <>
            <Detail key={camp.slug} camp={camp} camps={data.camps} />
            {data.sections.some((s) =>
              s.articles.some((a) => a.relatedCamp?.slug === camp.slug),
            ) && (
              <section className={reader.page}>
                <h2>{t('相关知识')}</h2>
                <div className={reader.list}>
                  {data.sections.flatMap((s) =>
                    s.articles
                      .filter((a) => a.relatedCamp?.slug === camp.slug)
                      .map((a) => (
                        <Link
                          key={a.slug}
                          href={learn + '/' + s.slug + '/' + a.slug}
                        >
                          {a.titleZh || a.title}
                        </Link>
                      )),
                  )}
                </div>
              </section>
            )}
          </>
        ) : (
          <Directory camps={data.camps} home={false} />
        )}
      </div>
    </DockLayout>
  );
}
