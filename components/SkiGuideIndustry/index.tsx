import { useEffect,useState } from 'react';
import Link from 'next/link';
import DockLayout from '@/components/Dock/Layout';
import SkiGuideNav from '@/components/SkiGuideNav';
import EmptyState from '@/components/EmptyState';
import { article } from '@api';
import styles from '@/styles/channels.module.scss';
export default function SkiGuideIndustry(){const[items,setItems]=useState<API.TArticle[]>([]);useEffect(()=>{article.getArticleList({limit:30,content_kind:'industry'}).then(r=>r.code===0&&setItems(r.data.article_list.filter(isSkiArticle)));},[]);return <DockLayout><div className={styles.channel}><div className={styles.channelNav}><SkiGuideNav/></div><section className={styles.newsList}>{items.length?items.map((item,index)=><Link className={styles.news} href={`/ski-guide/industry/${item.id}`} key={item.id}>{item.cover_pic_url&&<img src={item.cover_pic_url} alt=""/>}<div className={styles.newsBody}><h2>{item.article_title}</h2><p>{item.article_desc}</p><small>{item.author_name||'CityGuidePro'} · {item.published_time?new Date(item.published_time*1000).toLocaleDateString('zh-CN'):''} · 滑雪行业</small></div></Link>):<EmptyState title="暂无滑雪行业内容" description="管理员发布的雪场动态、赛事与行业资讯会显示在这里。"/>}</section></div></DockLayout>}

export const isSkiArticle = (item:API.TArticle) => item.content_kind==='industry' && /滑雪|雪场|snowboard|\bski(ing)?\b/i.test([item.article_title,item.tag,item.article_desc].join(' '));
