import { useEffect,useState } from 'react';
import Link from 'next/link';
import DockLayout from '@/components/Dock/Layout';
import RealEstateNav from '@/components/RealEstateNav';
import EmptyState from '@/components/EmptyState';
import { article } from '@api';
import styles from '@/styles/channels.module.scss';
export default function RealEstateIndustry(){const[items,setItems]=useState<API.TArticle[]>([]);useEffect(()=>{article.getArticleList({limit:30,content_kind:'industry'}).then(r=>r.code===0&&setItems(r.data.article_list));},[]);return <DockLayout><div className={styles.channel}><div className={styles.channelNav}><RealEstateNav/></div><section className={styles.newsList}>{items.length?items.map((item,index)=><Link className={styles.news} href={`/real-estate/industry/${item.id}`} key={item.id}>{item.cover_pic_url&&<img src={item.cover_pic_url} alt=""/>}<div className={styles.newsBody}><h2>{item.article_title}</h2><p>{item.article_desc}</p><small>{item.author_name||'CityGuidePro'} · {item.published_time?new Date(item.published_time*1000).toLocaleDateString('zh-CN'):''} · 地产行业</small></div></Link>):<EmptyState title="暂无地产行业内容" description="管理员发布的市场动态、政策与行业资讯会显示在这里。"/>}</section></div></DockLayout>}
