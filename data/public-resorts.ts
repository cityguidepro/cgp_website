import type { Guide } from './resort-guides';

export type ResortInfo = {
  id: number;
  slug: string;
  name: string;
  nameZh: string;
  summary: string;
  featured: boolean;
  countryCode: string;
  provinceCode: string;
  city: string;
  regionIds: string[];
  aliases: string[];
  activities: string[];
  features: string[];
  official: string;
  coverImage: string | null;
  statsUrl: string;
  elevationUrl: string;
  totalTrails: number | null;
  totalLifts: number | null;
  verticalDrop: number | null;
  beginnerPercentage: number | null;
  intermediatePercentage: number | null;
  advancedPercentage: number | null;
  expertPercentage: number | null;
  nightSkiing: boolean | null;
  terrainPark: boolean;
  operatingStatus: string;
  timezone: string;
  observedAt: string | null;
  snowfall24h: number | null;
  temperature: number | null;
  openTrails: number | null;
  openLifts: number | null;
  alerts: string;
  guide: Guide;
};
export const statusLabel: Record<string, string> = {
  unknown: '运营状态未知',
  open: '开放',
  partially_open: '部分开放',
  closed: '关闭',
  temporarily_closed: '临时关闭',
  upcoming: '即将开放',
  season_ended: '雪季结束',
};
export function recommended<T extends Pick<ResortInfo, 'featured'>>(items: T[]) {
  return [...items].sort((a, b) => Number(b.featured) - Number(a.featured));
}
export function listing(r: ResortInfo) {
  return {
    ...r,
    country: r.countryCode,
    province: r.provinceCode,
    regions: r.regionIds,
    address: r.name + ' · ' + r.city + ', ' + r.provinceCode,
    night: r.nightSkiing,
  };
}
