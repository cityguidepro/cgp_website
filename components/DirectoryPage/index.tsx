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
  MapPin,
  Globe,
  Translate,
  CaretDown,
} from '@/components/icons';
import { useSidebarExpanded } from '@/components/Dock/Layout';
import LegalFooterLinks from '@/components/LegalFooterLinks';
import Select from '@/components/Select';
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
function Card({ p }: { p: Provider }) {
  return (
    <article className={market.card}>
      <div className={market.priceRow}>
        <div>
          <strong>{p.price || '需询价'}</strong>
        </div>
        <mark className={p.status === '可接单' ? undefined : styles.muted}>
          {p.status}
        </mark>
      </div>
      <div className={styles.identity}>
        <span aria-hidden className={styles.avatar}>
          {p.name[0]}
        </span>
        <div>
          <h2>{p.name}</h2>
          <span>{p.category}</span>
        </div>
      </div>
      <div className={styles.meta}>
        {p.city?.trim() && (
          <span>
            <MapPin size={17} />
            作业地 · {p.city}
          </span>
        )}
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
          {p.website && (
            <a href={p.website} target="_blank" rel="noopener noreferrer">
              访问官网 ↗
            </a>
          )}
          {p.status !== '暂停接单' && (
            <>
              {p.email && <a href={'mailto:' + p.email}>{p.email}</a>}
              {p.phone && (
                <a href={'tel:' + p.phone.replace(/[^+0-9]/g, '')}>{p.phone}</a>
              )}
              {p.wechat && <span>微信 · {p.wechat}</span>}
            </>
          )}
        </div>
      </details>
    </article>
  );
}
export default function DirectoryPage({
  data,
  unavailable,
}: {
  data: Provider[];
  unavailable?: boolean;
}) {
  const cities = Array.from(new Set(data.map((p) => p.city).filter(Boolean)));
  const languages = Array.from(new Set(data.flatMap((p) => p.languages)));

  const expanded = useSidebarExpanded();
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [lang, setLang] = useState('');
  const [available, setAvailable] = useState(false);
  const result = data.filter(
    (p) =>
      (!category || category === p.category) &&
      (!city || city === p.city) &&
      (!lang || p.languages.includes(lang)) &&
      (!available || p.status === '可接单') &&
      [p.name, p.category, p.city, p.coverage, ...p.services, p.intro]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function reset() {
    setCategory('');
    setCity('');
    setLang('');
    setAvailable(false);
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
                onClick={() => setCategory(label)}
              >
                <Icon size={25} weight="fill" />
                <span>{label || '全部'}</span>
              </button>
            );
          })}
        </div>
        <div className={market.filters}>
          <div className={styles.tools}>
            <Select
              aria-label="作业地"
              value={city}
              onChange={setCity}
              options={[
                { value: '', text: '全部作业地' },
                ...cities.map((value) => ({ value, text: value })),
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
            {(category || city || lang || available || query) && (
              <Button type="button" light onClick={reset}>
                清空筛选
              </Button>
            )}
          </div>
          <div className={market.filterControls + ' ' + styles.filterControls}>
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="搜索服务商、城市或服务项目"
              aria-label="搜索服务商"
            />
            <label>
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
              />
              只看可接单
            </label>
          </div>
        </div>
        <div className={market.products}>
          <div className={styles.count} role="status">
            {category || '全部服务商'} · {result.length} 家
          </div>
          {result.map((p) => (
            <Card p={p} key={p.id ?? p.name} />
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
              {!!data.length && <button onClick={reset}>清空筛选</button>}
            </div>
          )}
        </div>
        <LegalFooterLinks />
      </main>
    </div>
  );
}
