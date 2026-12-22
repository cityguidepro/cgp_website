import {statusLabel} from '@/data/public-resorts';
import Link from 'next/link';
import { Heart, MapPin } from '@/components/icons';
import type { ResortInfo } from '@/data/public-resorts';
import css from './ResortCard.module.scss';

const tags: Record<string,string> = {
  'Terrain Expert':'高手挑战','Terrain Park':'地形公园',Beginner:'新手友好','Family Friendly':'亲子友好',
};

export default function ResortCard({resort:r,saved,onToggleSaved}:{
  resort:ResortInfo; saved:boolean; onToggleSaved:()=>void;
}) {
  const terrain = [
    {label:'初级', value:r.beginnerPercentage, color:'#22845f'},
    {label:'中级', value:r.intermediatePercentage, color:'#347fc8'},
    {label:'高级', value:r.advancedPercentage, color:'#364457'},
    {label:'专家', value:r.expertPercentage, color:'#885ba8'},
  ].filter(level => level.value !== null);
  return <article className={css.card}>
    <div className={css.cover}>
      {r.coverImage ? <img src={r.coverImage} alt={r.name} loading="lazy"/> :
        <svg viewBox="0 0 360 144" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <circle cx="278" cy="46" r="23" fill="#fff8df"/>
          <path fill="#abc5d6" d="M0 94L63 42 97 76 140 52 224 94 301 59 360 90V144H0Z"/>
          <path fill="#6288a3" d="M12 144L148 27 205 78 239 48 351 144Z"/>
          <path fill="#f7fcff" d="M83 83L148 27 205 78 177 66 167 74 146 51 125 79 124 64ZM205 78L239 48 282 85 246 67 239 78 230 68Z"/>
          <path fill="#31566e" d="M0 77L126 122 178 97 222 113 360 75V144H0Z"/>
          <path fill="#193b51" d="M0 111L108 132 186 120 240 129 360 99V144H0Z"/>
        </svg>}
      <span>{statusLabel[r.operatingStatus]}</span>
      <button type="button" aria-label={(saved?'取消收藏 ':'收藏 ')+r.name} aria-pressed={saved} onClick={onToggleSaved}>
        <Heart size={18} weight={saved?'fill':'regular'}/>
      </button>
    </div>
    <div className={css.body}>
      <div className={css.location}><MapPin size={14}/>{r.city}, {r.provinceCode}</div>
      <h2><Link href={'/ski-guide/resorts/'+r.slug}>{r.name}</Link></h2>
      <small>{r.nameZh}</small>
      <p>{r.summary}</p>
      <div className={css.stats}>
        <a href={r.statsUrl || undefined} target="_blank" rel="noreferrer"><strong>{r.totalTrails ?? '—'}</strong>雪道</a>
        <a href={r.statsUrl || undefined} target="_blank" rel="noreferrer"><strong>{r.totalLifts ?? '—'}</strong>缆车</a>
        <a href={r.elevationUrl || undefined} target="_blank" rel="noreferrer"><strong>{r.verticalDrop?.toLocaleString('en-CA') ?? '—'} m</strong>垂直落差</a>
      </div>
      {terrain.length > 0 && (
        <div className={css.terrain}>
          {terrain.length === 4 && (
            <div className={css.bar} aria-hidden="true">
              {terrain.map(level => <span key={level.label} style={{flex:level.value ?? 0,background:level.color}}/>)}
            </div>
          )}
          <div className={css.legend}>
            {terrain.map(level => <span key={level.label}>
              <i style={{background:level.color}}/>{level.label} {level.value}%
            </span>)}
          </div>
        </div>
      )}
      <div className={css.tags}>
        {r.nightSkiing && <span>夜滑</span>}
        {r.features.map(key=><span key={key}>{Object.hasOwn(tags,key)?tags[key]:key}</span>)}
      </div>
      <footer>暂无评价{r.guide.links.tickets && <a href={r.guide.links.tickets} target="_blank" rel="noreferrer">View Official Pricing ↗</a>}</footer>
    </div>
  </article>;
}
