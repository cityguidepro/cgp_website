import type { Provider } from './demo';
export type Filters = Record<string, string>;
export const labels: Filters = {
  kind: '仓型',
  province: '仓库所在省份',
  city: '仓库所在城市',
  platforms: '支持平台',
  models: '业务模式',
  cargo: '货物类型',
  units: '仓储单位',
  minimum: '最低入库量',
  area: '仓库面积',
  processing: '处理时效',
  system: '系统集成',
  temperature: '温控条件',
  customs: '清关能力',
  role: '企业角色',
  tracking: '货物追踪',
  scope: '配送范围',
  cities: '服务城市',
  speed: '配送时效',
  pickup: '取件方式',
  weight: '最大重量',
  size: '最大尺寸',
  vehicles: '配送车辆',
  proof: '签收凭证',
  origin: '起运国家',
  destination: '目的国家',
  mode: '运输方式',
  services: '服务能力',
  terms: '贸易条件',
  service: '交付方式',
  duration: '运输时效',
};
export const dimensions: Record<string, string[]> = {
  仓库: ['kind', 'province', 'city', 'platforms', 'cargo', 'services'],
  国际物流: ['origin', 'destination', 'mode', 'cargo', 'services'],
  本地配送: ['scope', 'cities', 'speed', 'cargo', 'pickup', 'services'],
};
export const highlights: Record<string, string[]> = {
  仓库: ['kind', 'city', 'province', 'platforms', 'models'],
  国际物流: ['role', 'customs', 'cargo'],
  本地配送: ['scope', 'cities', 'speed', 'cargo'],
};
const routeKeys = ['origin', 'destination', 'mode'];
export function values(p: Provider, key: string): string[] {
  if (key === 'services') return p.services;
  if (routeKeys.includes(key))
    return (p.shippingRoutes || []).map((r) => r[key]).filter(Boolean);
  return (p.attributes?.[key] || '')
    .split(/[、，,;/；]/)
    .map((x) => x.trim())
    .filter(Boolean);
}
export function matchesBusiness(p: Provider, f: Filters) {
  const keys = Object.keys(f).filter((k) => f[k]);
  const route = keys.filter((k) => routeKeys.includes(k));
  if (
    route.length &&
    !p.shippingRoutes?.some((r) => route.every((k) => r[k] === f[k]))
  )
    return false;
  return keys.every(
    (k) => routeKeys.includes(k) || values(p, k).includes(f[k]),
  );
}
export function routeTitle(r: Filters) {
  return r.origin + ' → ' + r.destination + ' · ' + r.mode;
}
export function orderedResults(data: Provider[], sort: string) {
  return data
    .slice()
    .sort(
      (a, b) =>
        Number(!!b.pending) - Number(!!a.pending) ||
        (a.pending
          ? 0
          : sort === 'name'
            ? a.name.localeCompare(b.name, 'zh-CN')
            : sort === 'review'
              ? (b.reviewedOn || '').localeCompare(a.reviewedOn || '')
              : 0),
    );
}
