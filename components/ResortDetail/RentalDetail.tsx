import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Buildings, Bus, Car, CaretDown, Coffee, Copy,
  ForkKnife, GraduationCap, Heart, MapPin, Ruler, ShareNetwork,
  ShoppingBag, SpeakerSlash, Tree, UserCircle,
} from '@/components/icons';
import DockLayout from '@/components/Dock/Layout';
import styles from '@/components/PropertyDetail/index.module.scss';
import SkiGuideNav from '@/components/SkiGuideNav';

import type {listing} from '@/data/public-resorts';
import {rentalProperties} from '@/data/ski-guide';
 const listingPhotos=['/figma/real-estate/north-vancouver.jpg'];
 import { DEMO_CONTENT_ENABLED } from '@/utils/environment';

const neighbourhood = [
  ['Quiet', 9, SpeakerSlash], ['滑雪学校', 9, GraduationCap],
  ['Car friendly', 9, Car], ['Parks', 8, Tree],
  ['Restaurants', 6, ForkKnife], ['Cafes', 4, Coffee],
  ['Transit friendly', 3, Bus], ['Shopping', 2, ShoppingBag],
] as const;

export default function ResortDetail({resorts}:{resorts:ReturnType<typeof listing>[]}) {
  const router = useRouter();
  const [activePhoto, setActivePhoto] = useState(0);
  const [saved, setSaved] = useState(false);
const resort=[...resorts,...rentalProperties].find(r=>r.id===Number(router.query.id) || ('slug' in r && r.slug===router.query.id));
 if(!resort || (!('slug' in resort) && !DEMO_CONTENT_ENABLED))return <DockLayout><SkiGuideNav/><p role="status">暂无雪场资料。</p></DockLayout>;
 const info = 'slug' in resort ? resort : null;
 const listingSummary='slug' in resort ? [['雪道总数',resort.totalTrails],['缆车总数',resort.totalLifts],['垂直落差',resort.verticalDrop+' m'],['夜滑',resort.nightSkiing?'有':'无']] : [['雪道类型',resort.type],['雪区数量',resort.zones],['夜滑',resort.night?'有':'无'],['参考价格',resort.price]];
   return (
    <DockLayout>
      <div className={styles.detailNav}><SkiGuideNav /></div>
      <div className={styles.layout}>
        <div className={styles.primary}>
          <section className={styles.gallery}>
            {listingPhotos.length > 0 && <img className={styles.hero} src={listingPhotos[Math.min(activePhoto, listingPhotos.length - 1)]} alt="雪场照片" />}
            <div className={styles.thumbnails}>{listingPhotos.map((photo, index) => (
              <button type="button" key={photo} className={activePhoto === index ? styles.thumbnailActive : ''} onClick={() => setActivePhoto(index)}>
                <img src={photo} alt={`雪场照片 ${index + 1}`} />
              </button>
            ))}</div>
          </section>

          <section className={`${styles.card} ${styles.headingCard}`}>
<div><h1>{resort.name}</h1><p>{resort.address}</p><p className={styles.mls}>雪场编号 {resort.id} <button onClick={()=>navigator.clipboard?.writeText(resort.name)}><Copy size={14}/>复制</button></p><p className={styles.publisher}>{info ? info.nameZh : '装备租赁 · 示例资料'}</p></div>
 <div className={styles.price}><div><span>{!info?'装备日租':'单日雪票'}</span></div><strong>{'price' in resort ? resort.price : <a href={resort.official}>View Official Pricing</a>}</strong></div>
 <div className={styles.features}><span><Buildings size={24}/>{'slug' in resort ? resort.totalTrails+' 条雪道' : resort.type}</span><span><Ruler size={24}/>{'slug' in resort ? resort.verticalDrop+' m 落差' : resort.zones+' 个雪区'}</span></div>          </section>

          <section className={styles.card}><h2>雪场概况</h2><div className={styles.summary}>{listingSummary.map(([label, value]) => <p key={label}><span>{label}</span><strong>{value || '—'}</strong></p>)}</div></section>
<section className={styles.card}><h2>雪场介绍</h2><p className={styles.description}>{info?.summary || '租赁价格为示例，请以雪场公告为准。'}</p><button className={styles.translate} type="button">文A 翻译</button></section>          <section className={styles.card}>
            <h2>周边配套</h2>
            <div className={styles.tabs}><button className={styles.tabActive}>Nearby</button><button>Schools</button><button>Daycares</button><button>Restaurants</button><button>Shopping</button></div>
            <div className={styles.neighbourhood}>{neighbourhood.map(([label, score, Icon]) => <div key={label}><Icon size={23} /><span>{label}</span><mark className={score >= 8 ? styles.high : score >= 4 ? styles.medium : styles.low}>A↓ {score}</mark><CaretDown size={16} /></div>)}</div>
          </section>
<section className={styles.card}><h2>位置</h2><div className={styles.map}><MapPin size={38}/><strong>{resort.address}</strong><span>加拿大</span></div></section></div>
 <aside className={styles.contactCard}><p className={styles.realtorLabel}>雪场服务</p><div className={styles.agent}><UserCircle size={52}/><div><strong>{resort.name}</strong><span>滑雪指南</span></div></div><div className={styles.contactActions}><Link href="/ski-guide/coaches">联系教练</Link><Link href="/ski-guide/rentals">装备租赁</Link></div><hr/><strong>出发提示</strong><p>出发前请确认天气与雪道开放情况。</p>          <div className={styles.utility}><button type="button" onClick={() => setSaved((value) => !value)}><Heart size={18} weight={saved ? 'fill' : 'regular'} />{saved ? '已收藏' : '收藏'}</button><button type="button"><ShareNetwork size={18} />分享</button></div>
        </aside>
      </div>

<section className={styles.similar}><h2>相似雪场</h2><div>{resorts.filter(r=>r.name!==resort.name).slice(0,3).map(r=><Link key={r.id} target="_blank" rel="noopener noreferrer" href={'/ski-guide/resorts/'+r.slug}><img src={listingPhotos[0]} alt={r.name}/><section><strong>{r.nameZh}</strong><p>{r.address}</p><span>{r.totalTrails} 条雪道</span></section></Link>)}</div></section>    </DockLayout>
  );
}
