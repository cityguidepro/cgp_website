import { Fragment } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { CaretRight } from '@/components/icons';
import { communityModules } from '@/utils/community-navigation';
import styles from './layout.module.scss';

const entries = [
  ...communityModules.local.entries,
  ...communityModules.commerce.entries,
];
const labels: Record<string, string> = {
  profile: '个人主页',
  detail: '详情',
  account: '账号设置',
  help: '帮助',
  settings: '设置',
  notifications: '通知',
  publications: '我的发布',
  edit: '创建帖子',
  contractors: '服务商',
  community: '社区',
  agents: '地产经纪',
  schools: '学校',
  rent: '租房',
  mls: 'MLS',
  industry: '行业资讯',
};

// Channel tabs are peers, even when their URLs contain multiple segments.
export function breadcrumbPlacement(pathname: string) {
  if (/^\/(import|profile)\//.test(pathname)) return 'none';
  if (pathname.startsWith("/camping-guide")) return "none";
  if (pathname.startsWith('/ski-guide/learn/')) return 'none';
  if (pathname.startsWith('/tools/')) return 'article';
  if (pathname.startsWith('/post/')) return 'article';
  if (/^\/(real-estate|ski-guide|local-service)(?:\/|$)/.test(pathname)) {
    return pathname.includes('[') ? 'below-tabs' : 'none';
  }
  if (/^\/(docs|knowledge)(?:\/|$)/.test(pathname)) return 'reader';
  return pathname.split('/').filter(Boolean).length > 1 ? 'frame' : 'none';
}

export default function Breadcrumbs({
  title,
  parent,
  root = { href: '/explore', label: '首页' },
  ancestors = [],
}: {
  title?: string;
  parent?: string;
  root?: { href: string; label: string };
  ancestors?: { href: string; label: string }[];
}) {
  const { pathname } = useRouter();
  const { t } = useTranslation('common');
  const parts = pathname.split('/').filter(Boolean);
  const entry = entries.find(([href]) => href === (parent || '/' + parts[0]));
  const current =
    title ||
    (parts.length === 1 && entry
      ? t(entry[1])
      : t(labels[parts[parts.length - 1]] || '详情'));
  return (
    <nav className={styles.crumbs} aria-label={t('面包屑导航')}>
      <Link href={root.href}>{t(root.label)}</Link>
      {entry && entry[0] !== '/explore' && (parent || parts.length > 1) && (
        <>
          <CaretRight size={14} aria-hidden />
          <Link href={entry[0]}>{t(entry[1])}</Link>
        </>
      )}
      {ancestors.map(({ href, label }) => (
        <Fragment key={href}>
          <CaretRight size={14} aria-hidden />
          <Link href={href}>{label}</Link>
        </Fragment>
      ))}
      <CaretRight size={14} aria-hidden />
      <span aria-current="page">{current}</span>
    </nav>
  );
}
