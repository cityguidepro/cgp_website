import { CheckCircle, Info, Warning, WarningCircle } from '@phosphor-icons/react';
import styles from './index.module.scss';
type Tone = 'info'|'success'|'warning'|'danger';
export default function Callout({ title, children, tone='info' }: { title:string; children?:React.ReactNode; tone?:Tone }) {
 const Icon=tone==='success'?CheckCircle:tone==='warning'?Warning:tone==='danger'?WarningCircle:Info;
 return <aside className={`${styles.callout} ${styles[tone]}`}><Icon size={21}/><div><strong>{title}</strong>{children&&<p>{children}</p>}</div></aside>;
}
