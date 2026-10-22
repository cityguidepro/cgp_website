import Head from 'next/head';
import Link from 'next/link';
import { ArrowLeft, Compass, HouseLine } from '@phosphor-icons/react';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import styles from '@/styles/error-page.module.scss';

export default function NotFoundPage() {
 return <div className={styles.page}><Head><title>页面未找到 · CityGuidePro</title></Head>
  <header><Link href="/explore"><Logo size={30} withTitle color="var(--color-logo-text)"/></Link><ThemeToggle/></header>
  <main><span className={styles.code}>404</span><div className={styles.icon}><Compass size={34}/></div><h1>这个页面找不到了</h1><p>链接可能已过期、内容已被删除，或者地址输入有误。</p><div className={styles.actions}><button onClick={()=>history.length>1?history.back():location.assign('/explore')}><ArrowLeft/>返回上一页</button><Link href="/explore"><HouseLine/>返回首页</Link></div></main>
 </div>;
}
