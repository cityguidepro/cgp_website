import { useState } from 'react';
import Link from 'next/link';
import type { ResortInfo } from '@/data/resort-cards';
import { guides } from '@/data/resort-guides';
import { Heart, Mountains } from '@/components/icons';
import ResortCard from './ResortCard';
import css from './Filters.module.scss';

export default function ResortDirectory({items, saved, toggleSaved}:{
  items:ResortInfo[]; saved:number[]; toggleSaved:(id:number)=>void;
}) {
  const [selected,select]=useState<number>();
  const current=items.find(item=>item.id===selected) ?? items[0];
  if(!current)return null;
  const guide=guides[current.slug];
  const path='/ski-guide/resorts/'+current.slug;
  return <div className={css.directory}>
    <section className={css.list} aria-label="雪场列表">
      {items.map(r=>{
        const active=r.id===current.id;
        const liked=saved.includes(r.id);
        const href='/ski-guide/resorts/'+r.slug;
        return <article className={css.item} key={r.id} data-active={active}>
          <div className={css.identity}>
            <span className={css.icon}><Mountains size={24}/></span>
            <div>
              <h2><Link href={href} onClick={event=>{
                if(event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                if(window.matchMedia('(min-width: 1101px)').matches){
                  event.preventDefault();
                  select(r.id);
                }
              }} aria-current={active?'true':undefined}>{r.name}</Link></h2>
              <small>{r.nameZh} · {r.city}, {r.provinceCode}</small>
            </div>
            <button type="button" aria-pressed={liked} aria-label={(liked?'取消收藏 ':'收藏 ')+r.name} onClick={()=>toggleSaved(r.id)}>
              <Heart size={18} weight={liked?'fill':'regular'}/>
            </button>
          </div>
          <p>{r.summary}</p>
          <div className={css.meta}>
            <span>雪道 {r.totalTrails} 条</span><span>缆车 {r.totalLifts} 部</span>
            <span>落差 {r.verticalDrop} m</span>{r.nightSkiing && <span>夜滑</span>}
            <Link href={href}>完整详情 →</Link>
          </div>
        </article>;
      })}
    </section>
    <aside className={css.detail} key={current.id} aria-label="雪场详情" tabIndex={0}>
      <div className={css.heading}><strong aria-live="polite">雪场详情 · {current.nameZh}</strong><Link href={path}>完整详情 →</Link></div>
      <ResortCard resort={current} saved={saved.includes(current.id)} onToggleSaved={()=>toggleSaved(current.id)}/>
      <div className={css.more}>
        <h3>交通与位置</h3><p>{guide.base}</p><p>{guide.access}</p>
        <h3>雪票与课程</h3><p>{guide.lessons}</p>
        <nav aria-label="雪场详情导航">
          {Object.entries({snow:'雪况',weather:'天气',map:'雪道图',travel:'交通',tickets:'雪票与课程',webcams:'摄像头',community:'社区'}).map(([key,label])=>
            <Link key={key} href={path+'?tab='+key}>{label}</Link>)}
        </nav>
      </div>
    </aside>
  </div>;
}
