import { useTranslation } from 'next-i18next';
import ResortCover from './ResortCover';
import { filterLabels as tags } from './filterLabels';
import {statusLabel} from '@/data/public-resorts';
import Link from 'next/link';
import { Heart, MapPin } from '@/components/icons';
import type { ResortInfo } from '@/data/public-resorts';
import css from './ResortCard.module.scss';

export default function ResortCard({resort:r,saved,onToggleSaved,directory=false}:{
  directory?:boolean; resort:ResortInfo; saved:boolean; onToggleSaved:()=>void;
}) {
  const { t } = useTranslation('common');
  const path='/ski-guide/resorts/'+r.slug+'/';
  const terrain = [
    {label:'初级', value:r.beginnerPercentage, color:'#22845f'},
    {label:'中级', value:r.intermediatePercentage, color:'#347fc8'},
    {label:'高级', value:r.advancedPercentage, color:'#364457'},
    {label:'专家', value:r.expertPercentage, color:'#885ba8'},
  ].filter(level => level.value !== null);
  return <article className={css.card}>
    <div className={css.cover}>
      <ResortCover resort={r}/>
      {r.operatingStatus !== 'unknown' && statusLabel[r.operatingStatus] && <span>{statusLabel[r.operatingStatus]}</span>}
      <button type="button" aria-label={(saved?'取消收藏 ':'收藏 ')+r.name} aria-pressed={saved} onClick={onToggleSaved}>
        <Heart size={18} weight={saved?'fill':'regular'}/>
      </button>
    </div>
    <div className={css.body}>
      <div className={css.location}><MapPin size={14}/>{r.city}, {r.provinceCode}</div>
      <h2><Link target="_blank" rel="noopener noreferrer" href={path}>{r.name}</Link></h2>
      <small>{r.nameZh}</small>
      <p>{r.summary}</p>
      <div className={css.stats}>
        <a href={r.statsUrl || undefined} target="_blank" rel="noreferrer"><strong>{r.totalTrails ?? '—'}</strong>{t('雪道')}</a>
        <a href={r.statsUrl || undefined} target="_blank" rel="noreferrer"><strong>{r.totalLifts ?? '—'}</strong>{t('缆车')}</a>
        <a href={r.elevationUrl || undefined} target="_blank" rel="noreferrer"><strong>{r.verticalDrop?.toLocaleString('en-CA') ?? '—'} m</strong>{t('垂直落差')}</a>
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
              <i style={{background:level.color}}/>{t(level.label)} {level.value}%
            </span>)}
          </div>
        </div>
      )}
      <div className={css.tags}>
        {r.nightSkiing && <span>{t('夜滑')}</span>}
        {r.features.map(key=><span key={key}>{t(Object.hasOwn(tags,key) ? tags[key] : key)}</span>)}
      </div>
      {directory ? <>
        <details className={css.trip}>
          <summary>{t('交通与课程')}</summary>
          {r.guide.base && <strong>{r.guide.base}</strong>}
          <p>{r.guide.access || t('暂无交通说明')}</p>
          <p>{r.guide.lessons || t('暂无课程说明')}</p>
          <Link target="_blank" rel="noopener noreferrer" href={path+'#tickets'}>{t('雪票与课程')} →</Link>
        </details>
        <footer className={css.shortcuts}>
          <Link target="_blank" rel="noopener noreferrer" href={path+'#snow'}>{t('雪况')}</Link>
          <Link target="_blank" rel="noopener noreferrer" href={path+'#weather'}>{t('天气')}</Link>
          <Link target="_blank" rel="noopener noreferrer" href={path+'#map'}>{t('雪道图')}</Link>
          <Link target="_blank" rel="noopener noreferrer" href={path}>{t('完整详情')} →</Link>
        </footer>
      </> : <footer>{t('暂无评价')}{r.guide.links.tickets && <a href={r.guide.links.tickets} target="_blank" rel="noreferrer">{t('查看官网价格')} ↗</a>}</footer>}
    </div>
  </article>;
}
