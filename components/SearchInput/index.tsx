import { useTranslation } from 'next-i18next';
import { MagnifyingGlass, SpinnerGap, X } from '@/components/icons';
import styles from './index.module.scss';

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'|'value'|'onChange'> & {
 value:string; onChange:(value:string)=>void; loading?:boolean; onSubmit?:()=>void;
};
export default function SearchInput({value,onChange,loading,onSubmit,className='',...props}:Props){
 const { t } = useTranslation('common');
 return <label className={`cgp-input-group ${styles.search} ${className}`}><MagnifyingGlass aria-hidden="true"/><input {...props} type="search" value={value} onChange={e=>onChange(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();onSubmit?.();}}}/>{loading?<SpinnerGap className={styles.spin} aria-label={t('搜索中')}/>:value?<button type="button" onClick={()=>onChange('')} aria-label={t('清空搜索')}><X/></button>:null}</label>;
}
