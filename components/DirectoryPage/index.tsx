import { FacebookLogo, InstagramLogo, LinkedinLogo } from '@phosphor-icons/react';
import {
  BusinessFilters,
  BusinessOverview,
  CategoryAttributes,
} from './BusinessInfo';
import { matchesBusiness, orderedResults, type Filters } from './business';
import { X } from '@keyline-icons/react';
import { useTranslation } from 'next-i18next';
import {
  coverageOptions,
  languageOptions,
  matchesDirectoryFilter,
} from './filters';
import Submit from './Submit';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import {
  MapPin,
  PhoneCall,
  Mail,
  Globe,
  ChatCircle,
  AddressBook,
  Warehouse,
  AirplaneTilt,
  Truck,
  Code,
  Palette,
  Megaphone,
  Camera,
  Scales,
  Storefront,
  Wrench,
} from '@/components/icons';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import Select from '@/components/Select';
import Card from '@/components/Card';
import ContentTag from '@/components/ContentTag';
import { PillTabs, PillTab } from '@/components/PillTabs';
import Button from '@/components/Button';
import SearchInput from '@/components/SearchInput';

import { categories, type Provider } from './demo';

import market from '@/components/MarketPage/index.module.scss';
import styles from './index.module.scss';

const icons = [
  AddressBook,
  Warehouse,
  AirplaneTilt,
  Truck,
  Code,
  Palette,
  Megaphone,
  Camera,
  Scales,
  Storefront,
  Wrench,
];
function publicAddress(p: Provider) {
  const labels = [
    p.name,
    p.category,
    ...(p.subcategories || []),
    ...p.services,
    p.intro,
  ].join(' ');
  return /家庭\s*[仓倉]|住宅[仓倉]|home(?:[- ]based)?[- ]warehous|residential warehouse/i.test(
    labels,
  )
    ? undefined
    : p.address;
}
function communicationLanguages(p: Provider) {
  const languages = p.languages.filter((language) => language.trim());
  return languages.length ? languages : ['英语'];
}

function ProviderLinks({ p }: { p: Provider }) {
  const { t } = useTranslation('common');
  if (!p.links || p.pending) return null;
  const items = [
    ['contact', t('官网联系页面'), Mail],
    ['services', t('官网服务页面'), Globe],
    ['linkedin', 'LinkedIn', LinkedinLogo],
    ['instagram', 'Instagram', InstagramLogo],
    ['facebook', 'Facebook', FacebookLogo],
  ] as const;
  const visible = items.filter(([key]) => p.links?.[key]?.startsWith('https://'));
  if (!visible.length) return null;
  return (
    <section>
      <h3>{t('官网与社交媒体')}</h3>
      <div className={styles.providerLinks}>
        {visible.map(([key, label, Icon]) => (
          <a key={key} href={p.links?.[key]} target="_blank" rel="noopener noreferrer">
            <Icon size={19} aria-hidden="true" />
            {label} <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}

function ProviderAvatar({ p }: { p: Provider }) {
  const [failed, setFailed] = useState('');
  return (
    <span aria-hidden className={styles.avatar}>
      {p.avatar?.startsWith('https://') && failed !== p.avatar ? (
        <img
          src={p.avatar}
          alt=""
          width={46}
          height={46}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(p.avatar || '')}
        />
      ) : (
        p.name[0]
      )}
    </span>
  );
}

type ResultProps = { p: Provider; onSelect?: () => void; active?: boolean };
export function ProviderListItem(props: ResultProps) {
  return <ProviderCard {...props} compact />;
}
export function ProviderCard({
  compact = false,
  p,
  onSelect,
  active,
}: ResultProps & { compact?: boolean }) {
  const { t } = useTranslation('common');

  return (
    <Card
      className={[
        styles.provider,
        compact ? styles.compact : styles.expandedCard,
        active ? styles.active : '',
      ].join(' ')}
    >
      <div className={styles.identity}>
        <ProviderAvatar p={p} />
        <div>
          <h2>
            {p.name}
            {p.preview && (
              <small className={styles.pending}>{t('本地预览')}</small>
            )}
            {p.pending && (
              <small className={styles.pending}>{t('待审核')}</small>
            )}
            {p.incomplete && (
              <small className={styles.pending}>{t('待补采')}</small>
            )}
          </h2>
          <ProviderCoverage p={p} />
        </div>
        {!compact && p.website && (
          <Button
            href={p.website}
            size="small"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('访问官网')} ↗
          </Button>
        )}
      </div>
      {!compact && p.intro && <p className={styles.intro}>{p.intro}</p>}
      <CategoryAttributes p={p} compact={compact} />
      {((!compact && (p.minimumOrder || p.turnaround)) || p.pending) && <div className={styles.meta}>
        {!compact && p.minimumOrder && (
          <span>
            {t('最低数量')} · {p.minimumOrder}
          </span>
        )}
        {!compact && p.turnaround && (
          <span>
            {t('处理时效')} · {p.turnaround}
          </span>
        )}
        {p.pending && <span>{t('仅你可见')}</span>}
      </div>}
      <div className={styles.tags}>
        {p.services.slice(0, compact ? 3 : 4).map((s) => (
          <ContentTag key={s} showHash={false}>
            {t(s)}
          </ContentTag>
        ))}
      </div>
      {onSelect && (
        <button
          type="button"
          className={styles.inspect}
          onClick={onSelect}
          aria-pressed={active}
          aria-label={t('服务商详情') + ' · ' + p.name}
        />
      )}
    </Card>
  );
}
function ProviderCoverage({ p }: { p: Provider }) {
  const { t } = useTranslation('common');
  const languages = communicationLanguages(p).map((language) => t(language)).join(' / ');
  if (!p.coverage && !languages) return null;
  return (
    <div className={styles.meta}>
      {p.coverage && <span>{t('覆盖')} · {t(p.coverage)}</span>}
      {languages && <span>{languages}</span>}
    </div>
  );
}
function ProviderDetail({ p }: { p: Provider }) {
  const { t } = useTranslation('common');
  const rows = [
    [
      '服务分类',
      [p.category, ...(p.subcategories || [])].map((v) => t(v)).join(' · '),
    ],
    [
      '服务项目',
      !Object.keys(p.serviceGroups || {}).length &&
        p.services.map((v) => t(v)).join('、'),
    ],
    ['服务范围', p.coverage && t(p.coverage)],
    ['沟通语言', communicationLanguages(p).map((language) => t(language)).join(' / ')],
    ['适用业务', p.suitableFor],
    ['服务限制', p.restrictions],
    ['最低数量', p.minimumOrder],
    ['处理时效', p.turnaround],
  ] as const;
  const contacts = [
    ['营业地址', MapPin, publicAddress(p)],
    [
      '电话',
      PhoneCall,
      p.phone && (
        <a href={'tel:' + p.phone.replace(/[^+0-9]/g, '')}>{p.phone}</a>
      ),
    ],
    ['邮箱', Mail, p.email && <a href={'mailto:' + p.email}>{p.email}</a>],
    ['微信', ChatCircle, p.wechat],
    [
      '官网',
      Globe,
      p.website && (
        <a href={p.website} target="_blank" rel="noopener noreferrer">
          {p.website} ↗
        </a>
      ),
    ],
  ] as const;
  return (
    <Card className={styles.detail}>
      <div className={styles.detailIdentity}>
        <ProviderAvatar p={p} />
        <div>
          <h2>{p.name}</h2>
          {p.preview && <small className={styles.pending}>{t('本地预览')}</small>}
          {p.pending && (
            <small className={styles.pending}>{t('待审核')} · {t('仅你可见')}</small>
          )}
        </div>
      </div>
      {p.intro && <p>{p.intro}</p>}
      <h3>{t('服务与合作条件')}</h3>
      <dl>
        {rows.map(([label, value]) =>
          value ? (
            <div key={label}>
              <dt>{t(label)}</dt>
              <dd>{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
      <BusinessOverview p={p} />
      <h3>{t('商务联系')}</h3>
      <dl className={styles.business}>
        {contacts.map(([label, Icon, value]) =>
          value ? (
            <div key={label}>
              <dt>
                <Icon size={18} aria-hidden="true" />
                {t(label)}
              </dt>
              <dd>{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
      <ProviderLinks p={p} />
      {p.reviewedOn && (
        <footer>
          {t('最近核对')} · <time dateTime={p.reviewedOn}>{p.reviewedOn}</time>{' '}
          UTC
        </footer>
      )}
    </Card>
  );
}
export default function DirectoryPage({
  data,
  catalog = {},
  unavailable,
  pendingError = false,
}: {
  data: Provider[];
  catalog?: Record<string, string[]>;
  unavailable?: boolean;
  pendingError?: boolean;
}) {
  const { t } = useTranslation('common');
  const router = useRouter();
  const panel = useRef<HTMLElement>(null);
  const hasPending = data.some((p) => p.pending);
  useEffect(() => {
    if (!hasPending && !pendingError) return;
    const refresh = () => {
      if (!document.hidden)
        void router.replace(router.asPath, undefined, { scroll: false });
    };
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [router, hasPending, pendingError]);
  const expanded = useSidebarExpanded();
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [area, setArea] = useState('');
  const [lang, setLang] = useState('');
  const [sub, setSub] = useState('');
  const [filters, setFilters] = useState<Filters>({});
  const [sort, setSort] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const result = orderedResults(
    data.map(p => p.profilesByCategory?.[category] ?? p).filter(
      (p) =>
        (!category || category === p.category) &&
        matchesBusiness(p, filters) &&
        matchesDirectoryFilter(
          coverageOptions,
          area,
          p.coverage.split(/[、,，/·]/),
        ) &&
        matchesDirectoryFilter(
          languageOptions,
          lang,
          communicationLanguages(p),
        ) &&
        (!sub || p.subcategories?.includes(sub)) &&
        [
          p.name,
          publicAddress(p),
          p.suitableFor,
          ...Object.values(p.attributes || {}),
          ...(p.shippingRoutes || []).flatMap((r) => Object.values(r)),
          p.category,
          ...(p.subcategories || []),
          p.coverage,
          ...p.services,
          p.intro,
          ...[
            p.category,
            p.coverage,
            ...communicationLanguages(p),
            ...(p.subcategories || []),
            ...p.services,
          ].map((label) => t(label)),
        ]
          .join(' ')
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    ),
    sort,
  );
  const [selected, setSelected] = useState<Provider['id'] | string>();
  const selectedProvider = result.find((p) => (p.id ?? p.name) === selected);
  const current = selectedProvider ?? result[0];
  useEffect(() => {
    if (!selectedProvider && selected !== undefined) setSelected(undefined);
  }, [selectedProvider, selected]);
  useEffect(() => {
    const media = window.matchMedia('(min-width:1288px)');
    const close = () => {
      if (media.matches) dialog.current?.close();
    };
    media.addEventListener('change', close);
    return () => media.removeEventListener('change', close);
  }, []);
  useEffect(() => {
    if (!selectedProvider) dialog.current?.close();
  }, [selectedProvider]);
  function reset() {
    setFilters({});
    setSelected(undefined);
    setCategory('');
    setArea('');
    setLang('');
    setSub('');
    setQuery('');
  }
  const categoryMenu = (
    <div
      className={market.categoryIcons + ' ' + styles.categories}
      role="group"
      aria-label={t('服务商一级分类')}
    >
      {['', ...categories].map((label, i) => {
        const Icon = icons[i];
        return (
          <button
            type="button"
            key={label}
            aria-label={t(label || '全部')}
            title={t(label || '全部')}
            aria-pressed={category === label}
            className={category === label ? market.categoryActive : ''}
            onClick={() => {
              setFilters({});
              setCategory(label);
              panel.current?.scrollTo(0, 0);
              window.scrollTo(0, 0);
              setSub('');
            }}
          >
            <Icon size={22} aria-hidden="true" />
            <span>{t(label || '全部')}</span>
          </button>
        );
      })}
    </div>
  );
  return (
    <div className={market.shell}>
      <main
        className={
          market.main +
          ' ' +
          styles.directory +
          ' ' +
          (expanded ? '' : market.mainCollapsed + ' ' + styles.collapsed)
        }
      >
        <div className="community-content">
          {categoryMenu}
          <div className={styles.filters}>
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder={t('搜索服务商、服务范围或服务项目')}
              aria-label={t('搜索服务商')}
            />
            {category && catalog[category]?.length > 0 && (
              <div className={styles.secondary}>
                <PillTabs key={category} label={t('二级分类')}>
                  {['', ...catalog[category]].map((tag) => (
                    <PillTab
                      key={tag}
                      active={sub === tag}
                      onClick={() => setSub(tag)}
                    >
                      {t(tag || '全部')}
                    </PillTab>
                  ))}
                </PillTabs>
              </div>
            )}
          </div>
          <BusinessFilters
            key={category}
            category={category}
            data={data}
            filters={filters}
            change={setFilters}
          />
          <div className={styles.layout}>
            <aside className={styles.panel} ref={panel}>
              <Submit
                onSaved={async () => {
                  reset();
                  await router.replace(router.asPath, undefined, {
                    scroll: true,
                  });
                  window.scrollTo(0, 0);
                }}
              />
              <div className={styles.desktopDetail} aria-live="polite">
                {current && (
                  <ProviderDetail
                    key={current.id ?? current.name}
                    p={current}
                  />
                )}
              </div>
            </aside>
            <div className={market.products + ' ' + styles.results}>
              <div className={styles.count}>
                <span role="status">
                  {t(sub || category || '全部服务商')} · {result.length}{' '}
                  {t('家')}
                </span>
                {(category || area || lang || query) && (
                  <Button type="button" light onClick={reset}>
                    {t('清空筛选')}
                  </Button>
                )}
                <div className={styles.toolbar}>
                  <Select
                    aria-label={t('服务范围')}
                    value={area}
                    onChange={setArea}
                    options={[
                      ...coverageOptions.map(([value]) => ({
                        value,
                        text: t(value),
                      })),
                      { value: '', text: t('全部服务范围') },
                    ]}
                  />
                  <Select
                    aria-label={t('沟通语言')}
                    value={lang}
                    onChange={setLang}
                    options={[
                      { value: '', text: t('全部语言') },
                      ...languageOptions.map(([value]) => ({
                        value,
                        text: t(value),
                      })),
                    ]}
                  />
                  <Select
                    aria-label={t('排序')}
                    value={sort}
                    onChange={setSort}
                    options={[
                      { value: '', text: t('默认排序') },
                      { value: 'name', text: t('按名称') },
                      { value: 'review', text: t('最近核对') },
                    ]}
                  />
                </div>
              </div>
              {pendingError && <p role="alert">{t('暂时无法加载你的申请')}</p>}
              {result.map((p) => (
                <div key={p.id ?? p.name} className={styles.entry}>
                  <ProviderCard
                    p={p}
                    active={p === current}
                    onSelect={() => {
                      setSelected(p.id ?? p.name);
                      panel.current?.scrollTo(0, 0);
                      if (window.matchMedia('(max-width:1287px)').matches) {
                        dialog.current?.showModal();
                        dialog.current?.scrollTo(0, 0);
                      }
                    }}
                  />
                </div>
              ))}
              {!result.length && (
                <div className={market.empty}>
                  <AddressBook size={36} />
                  <strong>
                    {t(
                      unavailable
                        ? '暂时无法加载服务商目录'
                        : data.length
                        ? '没有符合条件的服务商'
                        : '服务商资料整理中',
                    )}
                  </strong>
                  {unavailable && (
                    <button onClick={() => window.location.reload()}>
                      {t('重新加载')}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <dialog
          ref={dialog}
          className={styles.drawer}
          aria-label={t('服务商详情')}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          <div className={styles.drawerBar}>
            <Button size="small" onClick={() => dialog.current?.close()}>
              <X size={16} />
              {t('返回列表')}
            </Button>
          </div>
          {selectedProvider && <ProviderDetail p={selectedProvider} />}
        </dialog>
      </main>
    </div>
  );
}
