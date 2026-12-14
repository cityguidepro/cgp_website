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
  Translate,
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

export function ProviderCard({
  p,
  onSelect,
  active,
}: {
  p: Provider;
  onSelect?: () => void;
  active?: boolean;
}) {
  const { t } = useTranslation('common');

  return (
    <Card className={[styles.provider, active ? styles.active : ''].join(' ')}>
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
          <span>
            {[p.category, ...(p.subcategories || [])]
              .map((label) => t(label))
              .join(' · ')}
          </span>
        </div>
        {p.website && (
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
      {publicAddress(p) && (
        <p className={styles.address}>
          <MapPin size={17} aria-hidden />
          {publicAddress(p)}
        </p>
      )}
      {p.intro && <p className={styles.intro}>{p.intro}</p>}
      {(p.email || p.phone || p.wechat) && (
        <div className={styles.contacts}>
          {p.email && <a href={'mailto:' + p.email}>{p.email}</a>}
          {p.phone && (
            <a href={'tel:' + p.phone.replace(/[^+0-9]/g, '')}>{p.phone}</a>
          )}
          {p.wechat && (
            <span>
              {t('微信')} · {p.wechat}
            </span>
          )}
        </div>
      )}
      <div className={styles.meta}>
        {p.minimumOrder && (
          <span>
            {t('最低数量')} · {p.minimumOrder}
          </span>
        )}
        {p.turnaround && (
          <span>
            {t('处理时效')} · {p.turnaround}
          </span>
        )}
        {p.pending && <span>{t('仅你可见')}</span>}
        {p.coverage && (
          <span>
            {t('覆盖')} · {t(p.coverage)}
          </span>
        )}
        <span>
          {communicationLanguages(p)
            .map((language) => t(language))
            .join(' / ')}
        </span>
      </div>
      <div className={styles.tags}>
        {p.services.map((s) => (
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
function Details({ p }: { p: Provider }) {
  const { t } = useTranslation('common');
  const rows = [
    [
      '服务分类',
      [p.category, ...(p.subcategories || [])].map((v) => t(v)).join(' · '),
    ],
    ['服务项目', p.services.map((v) => t(v)).join('、')],
    ['服务范围', p.coverage && t(p.coverage)],
    ['适用业务', p.suitableFor],
    ['服务限制', p.restrictions],
    ['最低数量', p.minimumOrder],
    ['处理时效', p.turnaround],
  ] as const;
  const contacts = [
    [
      '沟通语言',
      Translate,
      communicationLanguages(p)
        .map((v) => t(v))
        .join(' / '),
    ],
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
      <header>
        {t('服务商详情')}
        {p.preview && <small className={styles.pending}>{t('本地预览')}</small>}
        {p.pending && (
          <small className={styles.pending}>
            {t('待审核')} · {t('仅你可见')}
          </small>
        )}
      </header>
      <div className={styles.detailIdentity}>
        <ProviderAvatar p={p} />
        <h2>{p.name}</h2>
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
  const result = data.filter(
    (p) =>
      (!category || category === p.category) &&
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
  );
  const [selected, setSelected] = useState<Provider['id'] | string>();
  const selectedProvider = result.find((p) => (p.id ?? p.name) === selected);
  const current = selectedProvider ?? result[0];
  useEffect(() => {
    if (!selectedProvider && selected !== undefined) setSelected(undefined);
  }, [selectedProvider, selected]);
  function reset() {
    setSelected(undefined);
    setCategory('');
    setArea('');
    setLang('');
    setSub('');
    setQuery('');
  }
  return (
    <div className={market.shell}>
      <main
        className={market.main + ' ' + (expanded ? '' : market.mainCollapsed)}
      >
        <h1 className={styles.sr}>{t('服务商目录')}</h1>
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
                aria-pressed={category === label}
                className={category === label ? market.categoryActive : ''}
                onClick={() => {
                  setCategory(label);
                  setSub('');
                }}
              >
                <Icon size={22} aria-hidden="true" />
                <span>{t(label || '全部')}</span>
              </button>
            );
          })}
        </div>
        <div className={market.filters}>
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
          <div className={styles.actions}>
            <div className={styles.tools}>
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
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder={t('搜索服务商、服务范围或服务项目')}
                aria-label={t('搜索服务商')}
              />
            </div>
          </div>
        </div>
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
                <Details key={current.id ?? current.name} p={current} />
              )}
            </div>
          </aside>
          <div className={market.products}>
            <div className={styles.count} role="status">
              <span>
                {t(sub || category || '全部服务商')} ·{' '}
                {t('服务商数量', { count: result.length })}
              </span>
              {(category || area || lang || query) && (
                <Button type="button" light onClick={reset}>
                  {t('清空筛选')}
                </Button>
              )}
            </div>
            {pendingError && <p role="alert">{t('暂时无法加载你的申请')}</p>}
            {result.map((p) => (
              <div key={p.id ?? p.name} className={styles.entry}>
                <ProviderCard
                  p={p}
                  active={p === current}
                  onSelect={() => {
                    panel.current?.scrollTo(0, 0);
                    setSelected(
                      selectedProvider === p &&
                        window.matchMedia('(max-width:1099px)').matches
                        ? undefined
                        : (p.id ?? p.name),
                    );
                  }}
                />
                {selectedProvider === p && (
                  <div className={styles.mobileDetail}>
                    <Details p={p} />
                  </div>
                )}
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
      </main>
    </div>
  );
}
