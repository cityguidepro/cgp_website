import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import {
  dimensions,
  labels,
  values,
  highlights,
  routeTitle,
  type Filters,
} from './business';
import type { Provider } from './demo';
import Select from '@/components/Select';
import styles from './index.module.scss';

export function availableFilters(data: Provider[], category: string) {
  const records = data
    .map((p) => p.profilesByCategory?.[category] ?? p)
    .filter((p) => p.category === category);
  return (dimensions[category] || [])
    .map((key) => ({
      key,
      options: Array.from(
        new Set(records.flatMap((p) => values(p, key)).filter((v) => v?.trim())),
      ).sort(),
    }))
    .filter(({ options }) => options.length > 0);

}

export function BusinessFilters({
  available,
  filters,
  change,
}: {
  available: ReturnType<typeof availableFilters>;
  filters: Filters;
  change: (filters: Filters) => void;
}) {
  const { t } = useTranslation('common');
  const [open, setOpen] = useState(false);
  if (!available.length) return null;
  return (
    <>
      <button
        type="button"
        className={styles.moreFilters}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {t('专属筛选')} · {Object.values(filters).filter(Boolean).length}{' '}
        {open ? '−' : '＋'}
      </button>
      <div
        className={styles.businessFilters + ' ' + (open ? '' : styles.folded)}
      >
        {available.map(({ key: k, options: all }) => {
          return (
            <Select
              key={k}
              fullWidth
              aria-label={t(labels[k])}
              value={filters[k] || ''}
              onChange={(value) => change({ ...filters, [k]: value })}
              options={[
                { value: '', text: t(labels[k]) },
                ...all.map((value) => ({ value, text: t(value) })),
              ]}
            />
          );
        })}
      </div>
    </>
  );
}

export function CategoryAttributes({
  p,
  compact,
}: {
  p: Provider;
  compact: boolean;
}) {
  const { t } = useTranslation('common');
  const routes = p.shippingRoutes || [];
  const keys = (highlights[p.category] || []).filter((k) => p.attributes?.[k]);
  if (!routes.length && !keys.length) return null;
  return (
    <div className={styles.highlights}>
      {routes.length > 0 && (
        <span>
          {routeTitle(routes[0])}
          {!compact && routes[0].terms ? ' · ' + routes[0].terms : ''}
          {routes.length > 1 ? ' +' + (routes.length - 1) : ''}
        </span>
      )}
      {keys.slice(0, compact ? 2 : 5).map((k) => (
        <span key={k}>
          {!compact && t(labels[k]) + ' · '}
          {t(p.attributes![k])}
        </span>
      ))}
    </div>
  );
}
export function ShippingRoutes({ p }: { p: Provider }) {
  const { t } = useTranslation('common');
  if (!p.shippingRoutes?.length) return null;
  return (
    <section>
      <h3>{t('运输线路')}</h3>
      {p.shippingRoutes.map((r, i) => (
        <div key={i} className={styles.route}>
          <strong>{routeTitle(r)}</strong>
          {['terms', 'service', 'duration', 'minimum'].map(
            (k) =>
              r[k] && (
                <div key={k}>
                  {t(k === 'minimum' ? '最低运输量' : labels[k])} · {r[k]}
                </div>
              ),
          )}
        </div>
      ))}
    </section>
  );
}
export function BusinessOverview({ p }: { p: Provider }) {
  const { t } = useTranslation('common');
  const entries = Object.entries(p.attributes || {}).filter(
    ([k, v]) => labels[k] && v,
  );
  const groups = Object.entries(p.serviceGroups || {});
  return (
    <>
      {entries.length > 0 && (
        <>
          <h3>{t('业务概况')}</h3>
          <dl>
            {entries.map(([k, v]) => (
              <div key={k}>
                <dt>{t(labels[k])}</dt>
                <dd>{t(v)}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <ShippingRoutes p={p} />
      {groups.length > 0 && (
        <>
          <h3>{t('服务能力')}</h3>
          <dl>
            {groups.map(([k, v]) => (
              <div key={k}>
                <dt>{t(k)}</dt>
                <dd>{v.map((x) => t(x)).join('、')}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </>
  );
}
