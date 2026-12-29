import { ShoppingBag, Users } from '@/components/icons';
import railStyles from '@/components/SkiGuidePage/SkiRail.module.scss';
import { useRouter } from 'next/router';
import { ResortRail, CourseRail, SkiRail, type RailResort } from '@/components/SkiGuidePage/SkiRail';
import { services } from '@/components/LocalServicePage/services';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import usePublishedPosts from '@/hooks/usePublishedPosts';
import { demoPosts, type DemoPost } from '@/utils/demo-posts';
import { useEffect, useState } from 'react';

import styles from './index.module.scss';

function Group({title, href, children}: {title:string; href:string; children:React.ReactNode}) {
  const { t } = useTranslation('common');
  return <section className={styles.digest}>
    <Link href={href} className={styles.digestHeading}>{t(title)}<span>{t('查看全部')} →</span></Link>
    {children}
  </section>;
}

export function Highlights() {
  const { posts, failed } = usePublishedPosts('news', 12, undefined, '', 'local');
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

export function CommunityHighlights({ posts }: { posts: DemoPost[] }) {
  if (!posts.length) return null;
  return (
    <Group title="社区动态" href="/explore?tab=latest">
      <div className={styles.activities}>
      {posts.slice(0,3).map(p => <Link key={p.id} href={'/post/'+p.id} className={styles.activity}>
        <strong>{p.title}</strong>
        {p.tag && <small>#{p.tag}</small>}
        {p.description && p.description !== p.title && <span>{p.description}</span>}
      </Link>)}
      </div>
    </Group>
  );
}

export function SkiHighlights({ articles }: { articles: GuideArticle[] }) {
  const [resortCards,setCards]=useState<RailResort[]>([]);
  useEffect(()=>{
    const controller=new AbortController();
    fetch('/api/ski-highlights?view=rails',{signal:controller.signal}).then(r=>r.ok?r.json():[]).then(setCards).catch(()=>{});
    return ()=>controller.abort();
  },[]);
  return <>
    {resortCards.length > 0 && <ResortRail items={resortCards} mobileTwoColumns />}
    <GuideHighlights guide="ski" articles={articles} />
    {resortCards.length > 0 && <CourseRail items={resortCards} mobileTwoColumns />}
  </>;
}

export function SkiServiceLinks() {
  const { t } = useTranslation('common');
  return (
    <Group title="滑雪指南" href="/ski-guide/">
      <div className={styles.serviceGrid}>
        <Link href="/ski-guide/rentals/">
          <ShoppingBag size={19} aria-hidden="true" />
          {t('装备租赁')}
        </Link>
        <Link href="/ski-guide/coaches/">
          <Users size={19} aria-hidden="true" />
          {t('滑雪教练')}
        </Link>
      </div>
    </Group>
  );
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

type GuideArticle = { title: string; summary?: string; href: string };

export function useGuideHighlights() {
  const { locale = 'cn' } = useRouter();
  const [articles, setArticles] = useState<Partial<Record<'ski' | 'camping', GuideArticle[]>>>({});

  useEffect(() => {
    const controller = new AbortController();
    setArticles({});
    fetch('/api/guide-highlights/?locale=' + encodeURIComponent(locale), { signal: controller.signal })
      .then((response) => response.ok ? response.json() : {})
      .then((data) => {
        if (!controller.signal.aborted) setArticles(data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [locale]);

  return articles;
}

export function GuideHighlights({ guide, articles }: {
  guide: 'ski' | 'camping';
  articles: GuideArticle[];
}) {
  const { t } = useTranslation('common');
  const title = guide === 'ski' ? '首页滑雪知识' : '首页露营知识';
  const href = guide === 'ski' ? '/ski-guide/learn/?preview=off' : '/camping-guide/learn/';
  if (!articles.length) return <Group title={title} href={href}>{null}</Group>;

  return (
    <SkiRail title={title} href={href} knowledgeGrid>
      {articles.map((article) => (
        <Link className={`${railStyles.tile} ${styles.guideArticle}`} key={article.href} href={article.href}>
          <strong>{article.title}</strong>
          {article.summary && <span>{article.summary}</span>}
        </Link>
      ))}
      <Link className={`${railStyles.tile} ${styles.guideMore}`} href={href}>
        <strong>{t('查看更多')} <span aria-hidden="true">→</span></strong>
      </Link>
    </SkiRail>
  );
}
