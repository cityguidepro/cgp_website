import { CheckCircle, Info, WarningCircle, X } from '@phosphor-icons/react';
import styles from './index.module.scss';
type Tone='info'|'success'|'danger';
export default function Toast({ title, message, tone='info', onClose }: { title:string; message?:string; tone?:Tone; onClose?:()=>void }) {
 const Icon=tone==='success'?CheckCircle:tone==='danger'?WarningCircle:Info;
 return <div className={`${styles.toast} ${styles[tone]}`} role={tone==='danger'?'alert':'status'}><Icon size={22} weight="fill"/><div><strong>{title}</strong>{message&&<p>{message}</p>}</div>{onClose&&<button onClick={onClose} aria-label="关闭提示"><X/></button>}</div>;
}
