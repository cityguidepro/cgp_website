import { MagnifyingGlass, SpinnerGap, X } from '@phosphor-icons/react';
import styles from './index.module.scss';

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'|'value'|'onChange'> & {
 value:string; onChange:(value:string)=>void; loading?:boolean; onSubmit?:()=>void;
};
export default function SearchInput({value,onChange,loading,onSubmit,className='',...props}:Props){
 return <label className={`${styles.search} ${className}`}><MagnifyingGlass aria-hidden="true"/><input {...props} type="search" value={value} onChange={e=>onChange(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();onSubmit?.();}}}/>{loading?<SpinnerGap className={styles.spin} aria-label="搜索中"/>:value?<button type="button" onClick={()=>onChange('')} aria-label="清空搜索"><X/></button>:null}</label>;
}
