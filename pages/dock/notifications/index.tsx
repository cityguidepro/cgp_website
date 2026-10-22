import { useEffect, useMemo, useState } from 'react';
import type { GetServerSideProps } from 'next';
import Link from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { ArrowRight, Bell, BookmarkSimple, ChatCircle, CheckCircle, Heart, Megaphone, ShieldCheck, Trash, UserPlus } from '@phosphor-icons/react';
import Layout from '@/components/Dock/Layout';
import { notifications } from '@api';
import styles from './index.module.scss';

type Category = 'all'|'interaction'|'comment'|'follow'|'listing'|'system';
const tabs: {id:Category;label:string}[] = [{id:'all',label:'全部'},{id:'interaction',label:'互动'},{id:'comment',label:'评论与回复'},{id:'follow',label:'关注'},{id:'listing',label:'交易与房源'},{id:'system',label:'系统通知'}];
const iconFor = (type:string) => type === 'like' ? Heart : type === 'favorite' ? BookmarkSimple : ['comment','reply','mention'].includes(type) ? ChatCircle : type === 'follow' ? UserPlus : type === 'report_result' ? ShieldCheck : type === 'system' ? Megaphone : Bell;
const dayGroup = (time:number) => { const d=new Date(time*1000);const now=new Date();const start=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();const value=d.getTime();return value>=start?'今天':value>=start-86400000?'昨天':'更早'; };
const timeText = (time:number) => new Intl.DateTimeFormat('zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(time*1000));

export default function NotificationsPage(){
 const [active,setActive]=useState<Category>('all');const [items,setItems]=useState<API.NotificationItem[]>([]);const [unread,setUnread]=useState(0);const [loading,setLoading]=useState(true);
 const load=async(category=active)=>{setLoading(true);try{const r=await notifications.list(category);if(r.code===0){setItems(r.data.notifications);setUnread(r.data.unread_count);}}finally{setLoading(false);}};
 useEffect(()=>{load(active);const timer=window.setInterval(()=>load(active),30000);return()=>window.clearInterval(timer);},[active]);
 const groups=useMemo(()=>['今天','昨天','更早'].map(label=>({label,items:items.filter(item=>dayGroup(item.create_time)===label)})).filter(group=>group.items.length),[items]);
 const open=async(item:API.NotificationItem)=>{if(!item.is_read){await notifications.read(item.id);setItems(current=>current.map(value=>value.id===item.id?{...value,is_read:1}:value));setUnread(value=>Math.max(0,value-1));}};
 const remove=async(item:API.NotificationItem)=>{await notifications.delete(item.id);setItems(current=>current.filter(value=>value.id!==item.id));if(!item.is_read)setUnread(value=>Math.max(0,value-1));};
 return <Layout><div className={styles.page}>
  <header className={styles.heading}><div><h1>通知</h1><p>{unread ? `${unread} 条未读消息` : '所有消息均已读'}</p></div><div><button disabled={!unread} onClick={async()=>{await notifications.readAll();setItems(current=>current.map(item=>({...item,is_read:1})));setUnread(0);}}><CheckCircle/>全部标为已读</button><button className={styles.clear} disabled={!items.length} onClick={async()=>{if(confirm('确定清空全部通知吗？')){await notifications.clear();setItems([]);setUnread(0);}}}><Trash/>清空</button></div></header>
  <nav className={styles.tabs}>{tabs.map(tab=><button key={tab.id} className={active===tab.id?styles.active:''} onClick={()=>setActive(tab.id)}>{tab.label}{tab.id==='all'&&unread>0?<span>{unread}</span>:null}</button>)}</nav>
  <section className={styles.list}>{loading&&!items.length?<div className={styles.empty}>正在读取通知…</div>:!items.length?<div className={styles.empty}>{active==='system'?<Megaphone size={38}/>:<Bell size={38}/>}<strong>{active==='system'?'暂时没有系统通知':'暂时没有通知'}</strong><span>{active==='system'?'平台公告、审核结果和账号安全消息会显示在这里':'新的互动、评论和系统消息会显示在这里'}</span></div>:groups.map(group=><div className={styles.group} key={group.label}><h2>{group.label}</h2>{group.items.map(item=>{const Icon=iconFor(item.type);const isSystem=['system','report_result'].includes(item.type);const body=<><div className={`${styles.avatar} ${isSystem?styles.systemIcon:''}`}>{item.actor_avatar_url?<img src={item.actor_avatar_url} alt=""/>:<Icon weight="fill"/>}</div><div className={styles.copy}><p>{item.actor_name&&<strong>{item.actor_name} </strong>}<b>{item.title}</b>{isSystem&&<em>{item.type==='report_result'?'审核结果':'官方'}</em>}</p>{item.content&&<span className={isSystem?styles.systemContent:''}>{item.content}</span>}<time>{timeText(item.create_time)}</time>{item.link&&isSystem?<small>查看详情 <ArrowRight/></small>:null}</div>{!item.is_read&&<i aria-label="未读"/>}</>;return <article className={`${styles.item} ${isSystem?styles.systemItem:''} ${!item.is_read?styles.unread:''}`} key={item.id}>
   {item.link?<Link href={item.link} onClick={()=>open(item)} className={styles.itemLink}>{body}</Link>:<button onClick={()=>open(item)} className={`${styles.itemLink} ${styles.readButton}`}>{body}</button>}
   <button className={styles.delete} aria-label="删除通知" onClick={()=>remove(item)}><Trash/></button>
  </article>})}</div>)}</section>
 </div></Layout>;
}
export const getServerSideProps:GetServerSideProps=async({locale})=>({props:{...(await serverSideTranslations(locale??'en',['common']))}});
