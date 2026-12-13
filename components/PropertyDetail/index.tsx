import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { article } from '@api';
import {
  ArrowLeft, Bed, Buildings, Bus, Car, CaretDown, Coffee, Copy,
  ForkKnife, GraduationCap, Heart, MapPin, Ruler, ShareNetwork,
  ShoppingBag, Shower, SpeakerSlash, Tree, UserCircle,
} from '@/components/icons';
import DockLayout from '@/components/Dock/Layout';
import styles from './index.module.scss';
import RealEstateNav from '@/components/RealEstateNav';

const photos = [
  '/figma/real-estate/property.jpg',
  '/figma/real-estate/north-vancouver.jpg',
  '/figma/home/house.jpg',
  '/figma/home/bathroom.jpg',
];

import { DEMO_CONTENT_ENABLED } from '@/utils/environment';

const summary = [
  ['Property Type', 'Single Family'], ['Built in', '2021'],
  ['Building Type', 'Townhouse'], ['Annual Property Taxes', '$3,240'],
  ['Title', 'Strata'], ['Time on REALTOR.ca', '1 day'],
  ['Land Size', '0'], ['Maintenance Fee', '$385/month'],
];

const neighbourhood = [
  ['Quiet', 9, SpeakerSlash], ['High School', 9, GraduationCap],
  ['Car friendly', 9, Car], ['Parks', 8, Tree],
  ['Restaurants', 6, ForkKnife], ['Cafes', 4, Coffee],
  ['Transit friendly', 3, Bus], ['Shopping', 2, ShoppingBag],
] as const;

export default function PropertyDetail() {
  const router = useRouter();
  const [activePhoto, setActivePhoto] = useState(0);
  const [saved, setSaved] = useState(false);
  const [listing, setListing] = useState<API.TArticle | null>(null);
  useEffect(() => {
    const id = Number(router.query.id);
    if (!id) return;
    article.articleDetail({ article_id: id }).then(response => {
      if (response.code === 0 && response.data.article_info?.content_kind === 'property') setListing(response.data.article_info);
    }).catch(() => undefined);
  }, [router.query.id]);
  const details = listing?.property_details || {};
  const detail = (key: string, fallback = '') => typeof details[key] === 'string' ? details[key] as string : fallback;
  const importedPhotos = Array.isArray(details.images) ? details.images.filter((value): value is string => typeof value === 'string') : [];
  const listingPhotos = importedPhotos.length ? importedPhotos : listing?.cover_pic_url
    ? [listing.cover_pic_url] : DEMO_CONTENT_ENABLED && !listing ? photos : [];
  if (!listing && !DEMO_CONTENT_ENABLED) return (
    <DockLayout><RealEstateNav /><p role="status">暂无可显示的房源资料。</p></DockLayout>
  );
  const listingSummary = listing ? [
    ['房屋类型', detail('style')], ['建造年份', detail('year_built')],
    ['房间总数', detail('rooms')], ['卧室', detail('bedrooms')],
    ['完整浴室', detail('bathrooms')], ['半浴室', detail('half_bathrooms')],
    ['室内面积', detail('floor_area')], ['土地面积', detail('lot_size')],
    ['土地面宽', detail('lot_frontage')], ['停车位', detail('parking_spaces')],
    ['年度房产税', detail('property_taxes')], ['景观', detail('view')],
  ] : summary;
  const equipment = [['家电', detail('appliances')], ['制冷', detail('cooling_features')], ['壁炉', detail('fireplace_features')], ['停车配置', detail('parking_features')]];
  const soldHistory = Array.isArray(details.sold_price_history) ? details.sold_price_history.filter((value): value is string => typeof value === 'string').map(value => value.split('|')) : [];
  return (
    <DockLayout>
      <div className={styles.detailNav}><RealEstateNav /></div>
      <div className={styles.breadcrumb}><Link href="/real-estate"><ArrowLeft size={16} /> MLS房源</Link><span>/</span>{!listing && <span>Richmond</span>}</div>
      <div className={styles.layout}>
        <div className={styles.primary}>
          <section className={styles.gallery}>
            {listingPhotos.length > 0 && <img className={styles.hero} src={listingPhotos[Math.min(activePhoto, listingPhotos.length - 1)]} alt="房源照片" />}
            <div className={styles.thumbnails}>{listingPhotos.map((photo, index) => (
              <button type="button" key={photo} className={activePhoto === index ? styles.thumbnailActive : ''} onClick={() => setActivePhoto(index)}>
                <img src={photo} alt={`房源照片 ${index + 1}`} />
              </button>
            ))}</div>
          </section>

          <section className={`${styles.card} ${styles.headingCard}`}>
            <div><h1>{listing?.article_title || '11 12251 NO. 2 ROAD'}</h1><p>{listing ? listing.address || '地址未提供' : 'Richmond, British Columbia V7E2G1'}</p><p className={styles.mls}>MLS® #: {listing ? listing.tag || '未提供' : 'W4690462'} <button type="button" onClick={() => navigator.clipboard?.writeText(listing ? listing.tag || '未提供' : 'W4690462')}><Copy size={14} />复制</button></p><p className={styles.publisher}>由 <Link href={`/${listing?.author_domain || 'cgp-admin'}`}>{listing?.author_name || '管理员'}</Link> 添加{detail('source_name') ? ` · 来源 ${detail('source_name')}` : ''}</p></div>
            <div className={styles.price}><div><span>For Sale</span></div><strong>${listing ? (listing.price ? Number(listing.price).toLocaleString('en-CA') : '—') : '825,900'}</strong></div>
            <div className={styles.features}>
              <span><Buildings size={24} />{detail('style', listing ? '—' : 'Townhouse')}</span><span><Bed size={24} />{detail('bedrooms', listing ? '—' : '2')} Bed</span><span><Shower size={24} />{detail('bathrooms', listing ? '—' : '1')} Bath</span><span><Ruler size={24} />{detail('floor_area', listing ? '—' : '1326 sqft')}</span>
            </div>
          </section>

          <section className={styles.card}><h2>Property Summary</h2><div className={styles.summary}>{listingSummary.map(([label, value]) => <p key={label}><span>{label}</span><strong>{value || '—'}</strong></p>)}</div></section>
          {listing && <section className={styles.card}><h2>房屋配置</h2><div className={styles.equipment}>{equipment.map(([label,value]) => <div key={label}><span>{label}</span><strong>{value || '未提供'}</strong></div>)}</div></section>}
          {listing && <section className={styles.card}><h2>Sold Price History</h2>{soldHistory.length ? <div className={styles.priceHistory}><div><strong>DATE</strong><strong>PRICE</strong></div>{soldHistory.map(([date,price]) => <div key={`${date}-${price}`}><span>{date}</span><strong>{price}</strong></div>)}</div> : <p className={styles.missingData}>该房源来源暂未提供历史成交价格。</p>}</section>}
          <section className={styles.card}><h2>Description</h2><p className={styles.description}>{listing ? listing.article_desc || '暂无描述' : 'Stunning Southpointe Cove, built by Westmark Development Group offers a wonderful lifestyle. Walking distance to the Marina, Steveston Village and parks.'}</p><button className={styles.translate} type="button">文A 翻译</button></section>
          {!listing && <section className={styles.card}>
            <h2>Neighbourhood</h2>
            <div className={styles.tabs}><button className={styles.tabActive}>Nearby</button><button>Schools</button><button>Daycares</button><button>Restaurants</button><button>Shopping</button></div>
            <div className={styles.neighbourhood}>{neighbourhood.map(([label, score, Icon]) => <div key={label}><Icon size={23} /><span>{label}</span><mark className={score >= 8 ? styles.high : score >= 4 ? styles.medium : styles.low}>A↓ {score}</mark><CaretDown size={16} /></div>)}</div>
          </section>}
          <section className={styles.card}><h2>Location</h2><div className={styles.map}><MapPin size={38} weight="fill" /><strong>{listing ? listing.address || '地址未提供' : 'Steveston, Richmond'}</strong><span>{listing ? `${detail('latitude')}, ${detail('longitude')}` : 'Near No. 2 Road & Moncton Street'}</span>{listing && detail('latitude') && <a href={`https://maps.google.com/?q=${detail('latitude')},${detail('longitude')}`} target="_blank" rel="noreferrer">在 Google Maps 查看</a>}</div></section>
          {listing && <section className={`${styles.card} ${styles.verification}`}><h2>资料来源与核验</h2><div><span>发布主体</span><strong>CityGuidePro 管理员</strong></div><div><span>资料来源</span><strong>{detail('source_name', '管理员录入')}</strong></div><div><span>MLS 编号</span><strong>{listing.tag || '未提供'}</strong></div><div><span>导入时间</span><strong>{detail('imported_at') ? new Date(detail('imported_at')).toLocaleString() : '未记录'}</strong></div><p>房源状态、价格和开放看房安排可能发生变化。交易或预约前，请通过原始房源页面或持牌经纪再次确认。</p>{detail('source_url') && <a href={detail('source_url')} target="_blank" rel="noreferrer">打开原始房源页面</a>}</section>}
        </div>

        <aside className={styles.contactCard}>
          {listing && <p className={styles.realtorLabel}>Listing REALTOR®</p>}
          <div className={styles.agent}>{detail('realtor_photo') ? <img src={detail('realtor_photo')} alt={detail('realtor_name', 'Listing REALTOR®')} /> : <UserCircle size={52} weight="fill" />}<div><strong>{listing ? detail('realtor_name', '未提供经纪姓名') : 'Harmanjot Deol'}</strong><span>{listing ? detail('realtor_company', '房源挂牌经纪') : '604-758-0777'}</span></div></div>
          <div className={styles.contactActions}>{detail('realtor_contact_url') ? <a href={detail('realtor_contact_url')} target="_blank" rel="noreferrer">联系经纪</a> : <Link href={`/${listing?.author_domain || 'cgp-admin'}`}>查看主页</Link>}{detail('realtor_phone') ? <a href={`tel:${detail('realtor_phone')}`}>致电</a> : <button type="button">联系平台</button>}</div>
          <hr /><strong>{listing ? `由 ${listing.author_name || '管理员'} 添加` : 'RE/MAX'}</strong><p>{listing ? '平台管理员负责整理发布；Listing REALTOR® 为原始房源页面注明的挂牌经纪。' : '#1500 - 701 West Georgia Street'}</p>{detail('realtor_website') && <a href={detail('realtor_website')} target="_blank" rel="noreferrer">经纪网站</a>}{detail('source_url') && <a href={detail('source_url')} target="_blank" rel="noreferrer">查看原始房源资料</a>}
          <div className={styles.utility}><button type="button" onClick={() => setSaved((value) => !value)}><Heart size={18} weight={saved ? 'fill' : 'regular'} />{saved ? '已收藏' : '收藏'}</button><button type="button"><ShareNetwork size={18} />分享</button></div>
        </aside>
      </div>

      {!listing && <section className={styles.similar}><h2>Similar Listings</h2><div>{[1,2,3].map((id) => <Link href={`/real-estate/${id}`} key={id}><img src="/figma/real-estate/property.jpg" alt="相似房源" /><section><strong>$1,225,000</strong><p>49-10233 River Drive Richmond, BC</p><span>3 bed · 3 bath · 1410 sqft</span></section></Link>)}</div></section>}
    </DockLayout>
  );
}
