import ResortCover from '@/components/SkiGuidePage/ResortCover';
import { services } from '@/components/LocalServicePage/services';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import usePublishedPosts from '@/hooks/usePublishedPosts';
import { demoPosts, type DemoPost } from '@/utils/demo-posts';
import { useEffect, useState } from 'react';
import type { ResortInfo } from '@/data/public-resorts';
import styles from './index.module.scss';

function Group({title, href, children}: {title:string; href:string; children:React.ReactNode}) {
  const { t } = useTranslation('common');
  return <section className={styles.digest}>
    <Link href={href} className={styles.digestHeading}>{t(title)}<span>{t('查看全部')} →</span></Link>
    {children}
  </section>;
}

export function Highlights() {
  const { posts, failed } = usePublishedPosts('feed', 12, undefined, '', 'local');
  const preview = failed && process.env.NODE_ENV === 'development';
  const news = preview ? demoPosts.filter(p => ['ontario-reopening-video','metro-weekend-guide','school-neighbourhood'].includes(p.id)) : posts.filter(p => p.rssSource || p.publicationKind === 'industry');
  if (!news.length) return null;
  return <Group title={preview ? '今日关注 · 示例' : '今日关注'} href="/news">
    {news.slice(0,3).map(p => <Link className={styles.headline} key={p.id} href={'/post/'+p.id+'?from=/news'}>
      {p.image && p.mediaType !== 'video' && <img className={styles.newsThumb} src={p.image} alt="" loading="lazy" />}
      <strong>{p.title}</strong><small>{p.rssSource?.name || p.tag}</small>
    </Link>)}
  </Group>;
}

export function LocalLinks() {
  const { t } = useTranslation('common');
  const {posts} = usePublishedPosts('pal', 3);
  return <>
    {!!posts.length && <Group title="找搭子" href="/pal">{posts.map(p =>
      <Link key={p.id} href={'/pal/'+p.id}>{p.title}</Link>)}</Group>}
    <Group title="本地服务" href="/local-service">
      <div className={styles.serviceGrid}>
        {services.map(([label, Icon]) => (
          <Link key={label} href={{pathname:'/local-service/contractors',query:{service:label}}}>
            <Icon size={19} aria-hidden="true" />{t(label)}
          </Link>
        ))}
      </div>
      <div className={styles.moreLinks}>
      <Link href="/local-service/contractors">{t('本地承包商')} →</Link>
      <Link href="/local-service/community">{t('装修帖子')} →</Link>
      </div>
    </Group>
  </>;
}

export function CommunityHighlights({ posts }: {posts:DemoPost[]}) {
  const [resortCards,setCards]=useState<Pick<ResortInfo,'id'|'slug'|'name'|'nameZh'|'city'|'totalTrails'|'totalLifts'|'verticalDrop'|'beginnerPercentage'>[]>([]);
  useEffect(()=>{
    const controller=new AbortController();
    fetch('/api/ski-highlights',{signal:controller.signal}).then(r=>r.ok?r.json():[]).then(setCards).catch(()=>{});
    return ()=>controller.abort();
  },[]);
  const { t } = useTranslation('common');
  return <>
    {!!posts.length && <Group title="社区动态" href="/explore?tab=latest">
      <div className={styles.activities}>
      {posts.slice(0,3).map(p => <Link key={p.id} href={'/post/'+p.id} className={styles.activity}>
        <strong>{p.title}</strong>
        {p.tag && <small>#{p.tag}</small>}
        {p.description && p.description !== p.title && <span>{p.description}</span>}
      </Link>)}
      </div>
    </Group>}
    <Group title="滑雪指南" href="/ski-guide/resorts">
      <div className={styles.mountains}>
        {resortCards.slice(0,3).map(r => <Link key={r.id} href={'/ski-guide/resorts/'+r.slug}>
          <span className={styles.resortPhoto}><ResortCover resort={r} /></span>
          <strong>{r.name}</strong>
          <small>{r.nameZh} · {r.city}</small>
          <small>{r.totalTrails ?? '—'} {t('雪道')} · {r.totalLifts ?? '—'} {t('缆车')}</small>
          <small>{t('垂直落差')} {r.verticalDrop ?? '—'} m</small>
          {r.beginnerPercentage != null && <span className={styles.terrain}>{t('初级雪道')} {r.beginnerPercentage}%</span>}
        </Link>)}
      </div>
      <div className={styles.moreLinks}>
        <Link href="/ski-guide/learn/">{t('滑雪知识')} →</Link>
        <Link href="/ski-guide/rentals/">{t('装备租赁')} →</Link>
        <Link href="/ski-guide/coaches/">{t('滑雪教练')} →</Link>
      </div>
    </Group>
  </>;
}

export function Recommendations() {
  const market = usePublishedPosts('market', 2);
  const homes = usePublishedPosts('property', 2);
  return <>
    {([[market.posts, '二手好物', '/market'], [homes.posts, '地产', '/real-estate']] as const).map(([items,title,href]) => items.length ? (
      <Group key={href} title={title} href={href}>
        {items.map(p => <Link key={p.id} href={href+'/'+p.id}>{p.title}</Link>)}
      </Group>
    ) : null)}
  </>;
}
