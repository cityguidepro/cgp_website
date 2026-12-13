import { useState } from 'react';
import {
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
  Globe,
  Translate,
  CaretDown,
} from '@/components/icons';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import LegalFooterLinks from '@/components/LegalFooterLinks';
import Select from '@/components/Select';
import Card from '@/components/Card';
import { PillTabs, PillTab } from '@/components/PillTabs';
import Button from '@/components/Button';
import SearchInput from '@/components/SearchInput';

import { categories, type Provider } from './demo';
import { DEMO_CONTENT_ENABLED } from '@/utils/environment';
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
export function ProviderCard({ p }: { p: Provider }) {
  const [failed, setFailed] = useState('');
  return (
    <Card className={styles.provider}>
      <div className={styles.identity}>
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
        <div>
          <h2>{p.name}</h2>
          <span>{[p.category, ...(p.subcategories || [])].join(' · ')}</span>
        </div>
        {p.website && (
          <a href={p.website} target="_blank" rel="noopener noreferrer">
            访问官网 ↗
          </a>
        )}
      </div>
      <div className={styles.meta}>
        <span>
          <Globe size={17} />
          覆盖 · {p.coverage}
        </span>
        <span>
          <Translate size={17} />
          {p.languages.join(' / ')}
        </span>
      </div>
      <div className={styles.tags}>
        {p.services.slice(0, 3).map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <details className={styles.detail}>
        <summary>
          查看详情
          <CaretDown size={16} />
        </summary>
        <p>{p.intro}</p>
        {p.services.length > 3 && <p>全部服务 · {p.services.join('、')}</p>}
        <div className={styles.contacts}>
          {p.email && <a href={'mailto:' + p.email}>{p.email}</a>}
          {p.phone && (
            <a href={'tel:' + p.phone.replace(/[^+0-9]/g, '')}>{p.phone}</a>
          )}
          {p.wechat && <span>微信 · {p.wechat}</span>}
        </div>
      </details>
    </Card>
  );
}
export default function DirectoryPage({
  data,
  catalog = {},
  unavailable,
}: {
  data: Provider[];
  catalog?: Record<string, string[]>;
  unavailable?: boolean;
}) {
  const areas = Array.from(
    new Set(data.flatMap((p) => p.coverage?.split('、') || [])),
  ).filter(Boolean);
  const languages = Array.from(new Set(data.flatMap((p) => p.languages)));

  const expanded = useSidebarExpanded();
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [area, setArea] = useState('');
  const [lang, setLang] = useState('');
  const [sub, setSub] = useState('');
  const result = data.filter(
    (p) =>
      (!category || category === p.category) &&
      (!area ||
        p.coverage === '全国' ||
        p.coverage.split('、').includes(area)) &&
      (!lang || p.languages.includes(lang)) &&
      (!sub || p.subcategories?.includes(sub)) &&
      [
        p.name,
        p.category,
        ...(p.subcategories || []),
        p.coverage,
        ...p.services,
        p.intro,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function reset() {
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
        <h1 className={styles.sr}>服务商目录 Service Directory</h1>
        <div
          className={market.categoryIcons + ' ' + styles.categories}
          role="group"
          aria-label="服务商一级分类"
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
                <Icon size={25} weight="fill" />
                <span>{label || '全部'}</span>
              </button>
            );
          })}
        </div>
        <div className={market.filters}>
          {category && catalog[category]?.length > 0 && (
            <div className={styles.secondary}>
              <PillTabs key={category} label={category + '二级分类'}>
                {['', ...catalog[category]].map((tag) => (
                  <PillTab
                    key={tag}
                    active={sub === tag}
                    onClick={() => setSub(tag)}
                  >
                    {tag || '全部'}
                  </PillTab>
                ))}
              </PillTabs>
            </div>
          )}
          <div className={styles.tools}>
            <Select
              aria-label="服务范围"
              value={area}
              onChange={setArea}
              options={[
                { value: '', text: '全部服务范围' },
                ...areas.map((value) => ({ value, text: value })),
              ]}
            />
            <Select
              aria-label="沟通语言"
              value={lang}
              onChange={setLang}
              options={[
                { value: '', text: '全部语言' },
                ...languages.map((value) => ({ value, text: value })),
              ]}
            />
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="搜索服务商、服务范围或服务项目"
              aria-label="搜索服务商"
            />
          </div>
        </div>
        <div className={market.products}>
          <div className={styles.count} role="status">
            <span>
              {sub || category || '全部服务商'} · {result.length} 家
              {DEMO_CONTENT_ENABLED && <span>本地示例数据</span>}
            </span>
            {(category || area || lang || query) && (
              <Button type="button" light onClick={reset}>
                清空筛选
              </Button>
            )}
          </div>
          {result.map((p) => (
            <ProviderCard p={p} key={p.id ?? p.name} />
          ))}
          {!result.length && (
            <div className={market.empty}>
              <AddressBook size={36} />
              <strong>
                {unavailable
                  ? '暂时无法加载服务商目录'
                  : data.length
                  ? '没有符合条件的服务商'
                  : '服务商资料整理中'}
              </strong>
              {unavailable && (
                <button onClick={() => window.location.reload()}>
                  重新加载
                </button>
              )}
            </div>
          )}
        </div>
        <LegalFooterLinks />
      </main>
    </div>
  );
}
