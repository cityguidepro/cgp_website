import SectionLinks from '@/components/PillTabs/SectionLinks';
import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import {useRouter} from 'next/router';
import DockLayout from '@/components/Dock/Layout';
import SkiGuideNav from '@/components/SkiGuideNav';
import {Heart,ShareNetwork,MapPin} from '@/components/icons';
import {listing, statusLabel, type ResortInfo} from '@/data/public-resorts';
import {regionLabel} from '@/data/ski-regions';
import useSavedResorts from '@/hooks/useSavedResorts';
import RentalDetail from './RentalDetail';
import css from './index.module.scss';

const tabs = [
 ['overview','概览','Overview'],['snow','雪况','Snow Report'],['weather','天气','Weather'],
 ['map','雪道图','Trail Map'],['travel','交通','Getting Here'],['tickets','雪票与课程','Tickets & Lessons'],
 ['webcams','摄像头','Webcams'],['community','社区','Community'],
] as const;

export default function ResortDetail({catalog:resortCards}:{catalog:ResortInfo[]|null}){
 const router=useRouter();
 if(!resortCards)return <DockLayout><SkiGuideNav/><p role="alert">雪场资料暂时无法加载。<button onClick={()=>location.reload()}>重试</button></p></DockLayout>;
 const id=router.query.id;
 const resort=resortCards.find(item=>item.slug===id || item.id>0 && String(item.id)===id);
 if (!resort) return <RentalDetail resorts={resortCards.map(listing)}/>;
 return <GuidePage key={resort.slug} resort={resort} resortCards={resortCards}/>;
}

function GuidePage({resort:r,resortCards}:{resort:ResortInfo;resortCards:ResortInfo[]}){
 const router=useRouter();
 const {saved,toggleSaved}=useSavedResorts();
 const [message,setMessage]=useState('');
 const liked=saved.includes(r.id);
 const guide=r.guide;
 const active=tabs.find(([key])=>key===router.query.tab) || tabs[0];
 const english=router.locale==='en';
 const path='/ski-guide/resorts/'+r.slug;
 const url=(key:keyof typeof guide.links)=>guide.links[key];
 const out=(href:string,text:string)=>href && <a href={href} target="_blank" rel="noopener noreferrer">{text} ↗</a>;
 const levels=[
  ['初级',r.beginnerPercentage,'#22845f'],['中级',r.intermediatePercentage,'#347fc8'],
  ['高级',r.advancedPercentage,'#364457'],['专家',r.expertPercentage,'#885ba8'],
 ] as const;
 const regions=r.regionIds.map(id=>regionLabel(r.provinceCode+':'+id,english)).join(' · ');
 async function share(){
  try {
   if(navigator.share) await navigator.share({title:r.name,url:window.location.href});
   else {await navigator.clipboard.writeText(window.location.href);setMessage('链接已复制');}
  } catch(error){if((error as Error).name!=='AbortError')setMessage('请复制浏览器地址栏中的链接');}
 }
 function panel(){
  switch(active[0]){
   case 'overview':return <>
    <p>{r.summary}</p><p>{guide.terrain}</p>
    <div className={css.tags}>
     {r.activities.map(x=><span key={x}>{x==='skiing'?'双板':x==='snowboarding'?'单板':x}</span>)}{r.nightSkiing && <span>夜滑</span>}
     {r.terrainPark && <span>地形公园</span>}
     {r.features.includes('Family Friendly') && <span>亲子友好</span>}
     {r.features.includes('Beginner') && <span>新手友好</span>}
    </div>
    {levels.some(([,v])=>v!==null) && <><h3>雪道难度分布</h3>
     {levels.map(([label,v,color])=>v===null?null:<div key={label} className={css.level}>
      {label}<div><div style={{width:v+'%',background:color}}/></div><b>{v}%</b>
     </div>)}
     <small>按来源公布的比例展示，四舍五入后合计可能与 100% 略有不同。</small></>}
    <div className={css.links}>{out(r.statsUrl,'雪道与缆车数据')}{out(r.elevationUrl,'海拔资料')}</div></>;
   case 'snow':return <><p>{guide.snow}</p><p>最新开放情况请以官方报告为准。</p>
    {r.alerts && <p>{r.alerts}</p>}
    <p>{[r.snowfall24h!=null&&'24 小时降雪 '+r.snowfall24h+' cm',r.openTrails!=null&&'开放雪道 '+r.openTrails,r.openLifts!=null&&'开放缆车 '+r.openLifts].filter(Boolean).join(' · ')}</p>
    <div className={css.links}>{out(url('report'),'官方雪况报告')}{r.observedAt && <small>观测时间 · {r.observedAt}</small>}</div></>;
   case 'weather':return <><p>{guide.weather}</p>{r.temperature!=null && <p>实测气温 {r.temperature} °C · {r.observedAt}</p>}<p>{r.timezone && '当地时区 · '+r.timezone}</p>{out(url('forecast'),'查看山地天气')}</>;
   case 'map':return <><p>{guide.terrain}</p><div className={css.links}>{out(url('map'),'打开官方雪道图')}{out(url('report'),'查看开放信息')}</div></>;
   case 'travel':return <><h3>导航目的地</h3><p>{guide.base}</p><p>{guide.access}</p>
    <div className={css.links}>{guide.base && out('https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(guide.base+', Canada'),'Google Maps 路线')}{out(url('travel'),'官方交通指南')}</div></>;
   case 'tickets':return <><p>{guide.lessons}</p><p>按出行日期、年龄与票种查看加元报价，税费以官网结算页为准。</p>
    <div className={css.links}>{out(url('tickets'),'查看官方雪票')}{out(url('school'),'滑雪课程')}</div></>;
   case 'webcams':return <><p>{guide.camera}</p>{out(url('cams'),'打开官方摄像头')}</>;
   case 'community':return <><p>暂无评价。当前尚未接入雪场专属讨论。</p><div className={css.links}><Link href="/pal">去找搭子 →</Link><Link href="/explore">浏览社区 →</Link></div></>;
  }
 }
 return <DockLayout>
  <Head><title>{r.name} · {active[1]} | CGP 滑雪指南</title><meta name="description" content={r.summary}/></Head>
  <div className={'community-content '+css.page}>
   <SkiGuideNav/>
   <header className={css.hero}>
    {r.coverImage ? <img src={r.coverImage} alt="" /> : <svg viewBox="0 0 640 240" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
     <circle cx="520" cy="66" r="34" fill="#ffedc5"/>
     <path fill="#87acbf" d="M0 240L168 98 240 145 383 28 500 130 584 83 640 126V240Z"/>
     <path fill="#eaf6fa" d="M284 109L383 28 500 130 420 83 429 105 376 64 344 107 344 80Z"/>
     <path fill="#426c86" d="M0 240L140 145 271 177 356 127 408 157 533 90 640 156V240Z"/>
     <path fill="#21465f" d="M0 240L325 203 478 141 523 163 640 113V240Z"/>
     <path fill="#102f43" d="M0 240L434 212 640 161V240Z"/>
    </svg>}
    <div className={css.identity}><div><MapPin size={16}/> {r.city}, {r.provinceCode} {regions && '· '+regions}</div>
     <h1>{r.name}</h1><p>{r.nameZh}</p></div>
    <div className={css.actions}>
     <button aria-pressed={liked} onClick={()=>toggleSaved(r.id)}><Heart size={17} weight={liked?'fill':'regular'}/>{liked?'已收藏':'收藏'}</button>
     <button onClick={share}><ShareNetwork size={17}/>分享</button>
     <span role="status">{message}</span>
    </div>
   </header>
   <div className={css.metrics}>
    {[[r.totalTrails,'雪道总数'],[r.totalLifts,'缆车总数'],[r.verticalDrop==null?'—':r.verticalDrop+' m','垂直落差'],[r.nightSkiing==null?'待确认':r.nightSkiing?'有':'无','夜滑设施']].map(([value,label])=><div key={label}><strong>{value ?? '—'}</strong>{label}</div>)}
   </div>
   <SectionLinks
     className={css.tabs}
     label="雪场详情"
     items={tabs.map(([key, zh, en]) => ({
       href: key === 'overview' ? path : path + '?tab=' + key,
       title: english ? en : zh,
       active: active[0] === key,
     }))}
   />
   <div className={css.columns}>
    <section className={css.panel}><h2>{active[1]} <small>{active[2]}</small></h2>{panel()}</section>
    <aside>
     <section className={css.panel}><h3>出行信息</h3><p>{guide.base}</p>
      <small>{statusLabel[r.operatingStatus]}</small>
      <div className={css.shortcuts}>{out(url('report'),'今日雪况')}{out(url('tickets'),'官方票价')}{out(r.official,'雪场官网')}</div>
     </section>
     <section className={css.panel}><h3>其他雪场</h3>
      {resortCards.filter(item=>item.id!==r.id).map(item=><Link className={css.other} key={item.slug} href={'/ski-guide/resorts/'+item.slug}>{item.name}<span>›</span></Link>)}
      <Link className={css.other} href="/ski-guide/resorts/?location=CA">全部雪场<span>→</span></Link>
     </section>
    </aside>
   </div>
  </div>
 </DockLayout>;
}
