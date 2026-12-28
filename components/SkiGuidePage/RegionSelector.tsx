import {useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/router';
import {useTranslation} from 'next-i18next';
import {CaretDown} from '@/components/icons';
import {defaultRegion, matchesRegion, nearby, provinces, regionLabel, validRegion, type Resort} from '@/data/ski-regions';
import styles from '@/components/RealEstatePage/index.module.scss';

const storageKey='cgp.ski.resorts.region';
function remembered(){
 try{return validRegion(localStorage.getItem(storageKey));}catch{return '';}
}

export function useRegion(enabled:boolean){
 const router=useRouter();
 const url=validRegion(router.query.location);
 const [value,setValue]=useState(url || defaultRegion);
 const [status,setStatus]=useState<'idle'|'busy'|'failed'>('idle');
 const generation=useRef(0);

 function select(key:string){
  generation.current++;
  setStatus('idle');
  setValue(key);
  try{localStorage.setItem(storageKey,key);}catch{/* Storage is optional. */}
  void router.replace({pathname:router.pathname,query:{...router.query,location:key}},undefined,{shallow:true,scroll:false});
 }

 function locate(manual:boolean){
  const id=++generation.current;
  const fail=()=>{if(manual && generation.current===id)setStatus('failed');};
  if(manual)setStatus('busy');
  if(!navigator.geolocation){fail();return;}
  navigator.geolocation.getCurrentPosition(({coords})=>{
   if(id!==generation.current)return;
   const key=nearby(coords.latitude,coords.longitude);
   if(!key){fail();return;}
   if(manual)select(key);
   else setValue(key);
  },fail,{timeout:6000,maximumAge:300000});
 }

 useEffect(()=>{
  if(!enabled || !router.isReady)return;
  const id=++generation.current;
  const preferred=url || remembered();
  setValue(preferred || defaultRegion);
  setStatus('idle');
  if(!preferred && navigator.permissions){
   navigator.permissions.query({name:'geolocation'}).then(p=>{
    if(p.state==='granted' && generation.current===id)locate(false);
   }).catch(()=>{});
  }
  return ()=>{generation.current++;};
 },[enabled,router.isReady,url]);
 return {value,select,status,locate};
}

type RegionSelection = Pick<ReturnType<typeof useRegion>, 'value' | 'select'> &
 Partial<Pick<ReturnType<typeof useRegion>, 'status' | 'locate'>>;

export function RegionSelector({region,english,open,toggle,items=[],catalog}:{
 region:RegionSelection;english:boolean;open:boolean;toggle:(open:boolean)=>void;items?:Resort[];
 catalog?: {
  areas: (code:string) => string[];
  cities: (code:string) => string[];
  label: (key:string) => string | undefined;
  count: (key:string) => number;
 };
}){
 const { t } = useTranslation('common');
 const [code,setCode]=useState('BC');
 const province=provinces.find(p=>p.code===code) || provinces[0];
 const label = (key:string) => catalog?.label(key) || regionLabel(key,english);
 const areas = catalog?.areas(province.code) ?? province.areas.map(([id])=>province.code+':'+id);
 const cities = catalog?.cities(province.code) ?? province.cities.map(c=>province.code+':'+c.en);
 function option(key:string){
  const selected=key===region.value;
  return <button key={key} type="button" aria-pressed={selected}
    className={selected?styles.menuActive:''}
    onClick={()=>{region.select(key);toggle(false);}}>
    {label(key)}<small>{catalog ? catalog.count(key) : items.filter(r=>matchesRegion(r,key)).length}</small>
  </button>;
 }
 return <div className={`cgp-dropdown cgp-action-menu ${styles.filterDropdown}`}>
  <button type="button" aria-expanded={open} className={`cgp-dropdown-trigger ${styles.filterSelected}`}
   onClick={()=>{if(!open)setCode(region.value==='CA'?'BC':region.value.split(':')[0]);toggle(!open);}}>
    {label(region.value)} <CaretDown size={15}/>
  </button>
  {open && <div className={`cgp-dropdown-options ${styles.dropdownMenu} ${styles.locationMenu}`} style={{maxWidth:'calc(100vw - 32px)'}}>
   <div className={styles.provinceColumn}>
    {region.locate && <button type="button" disabled={region.status==='busy'} onClick={()=>region.locate?.(true)}>
     {region.status==='busy'?(english?'Locating…':'定位中…'):(english?'Use my location':'使用当前位置')}
    </button>}
    {region.status==='failed' && <small role="status">{english?'Choose a region manually':'无法推荐，请手动选择'}</small>}
    {option('CA')}
    {provinces.map(p=><button type="button" key={p.code} aria-pressed={code===p.code}
     className={code===p.code?styles.menuActive:''} onClick={()=>setCode(p.code)}>
     {english ? p.en : t(p.zh)}<small>{p.code} ›</small></button>)}
   </div>
   <div className={styles.cityColumn} key={code}>
    {option(province.code)}
    {!!areas.length && <small>{catalog ? t('区域') : english ? 'Destinations' : '滑雪目的地'}</small>}
    {areas.map(option)}
    {!!cities.length && <small>{t('城市')}</small>}
    {cities.map(option)}
   </div>
  </div>}
 </div>;
}
