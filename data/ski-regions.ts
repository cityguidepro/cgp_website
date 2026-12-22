import { CANADA_LOCATIONS } from '@/utils/canada-locations';
import type { listing } from './public-resorts';

export type Resort = Pick<ReturnType<typeof listing>, 'province'|'country'|'regions'|'city'>;
export const defaultRegion = 'BC:greater-vancouver';

// Approximate recommendation centres, with a maximum radius in kilometres.
type Area = [string,string,string,number,number,number];
const areas: Record<string,Area[]> = {
 BC: [
  ['greater-vancouver','Greater Vancouver','大温地区',49.28,-123.12,48],
  ['sea-to-sky','Sea to Sky','海天走廊',49.95,-123.14,65],
  ['fraser-valley','Fraser Valley','菲沙河谷',49.1,-122.1,52],
  ['vancouver-island','Vancouver Island','温哥华岛',49.45,-124.8,110],
  ['okanagan','Okanagan','奥肯那根',49.89,-119.49,100],
  ['kootenay-rockies','Kootenay Rockies','库特尼落基山脉',49.65,-116.3,140],
  ['northern-bc','Northern BC','卑诗北部',53.92,-122.75,240],
  ['thompson','Thompson','汤普森地区',50.8,-120.2,75],
 ],
};
const extraCities = [
 {en:'West Vancouver',zh:'西温哥华'}, {en:'Whistler',zh:'惠斯勒'},
 {en:'Hemlock Valley',zh:'海姆洛克谷'},
];
export const provinces = CANADA_LOCATIONS.map(p=>({
 ...p, areas:areas[p.code] || [],
 cities:p.code==='BC'?[...p.cities,...extraCities]:p.cities,
}));
const labels = new Map<string,string[]>([['CA',['Canada','加拿大全部地区']]]);
for(const p of provinces){
 labels.set(p.code,[p.en,p.zh]);
 for(const [id,en,zh] of p.areas) labels.set(p.code+':'+id,[en,zh]);
 for(const city of p.cities) labels.set(p.code+':'+city.en,[city.en,city.zh]);
}
export function validRegion(input:unknown){
 return typeof input==='string' && labels.has(input)?input:'';
}
export function regionLabel(key:string,english:boolean){
 return labels.get(key)?.[english?0:1] || key;
}
export function matchesRegion(r:Resort,key:string){
 const [province,place]=key.split(':');
 return key===r.country || (r.province===province && (!place || r.city===place || r.regions.includes(place)));
}
export function nearby(lat:number,lon:number){
 let result='',best=Infinity;
 function consider(key:string,y:number,x:number,radius:number){
  const km=111*Math.hypot(lat-y,(lon-x)*Math.cos(lat*Math.PI/180));
  if(km<=radius && km<best){result=key;best=km;}
 }
 for(const p of provinces) for(const [id,,,y,x,radius] of p.areas)
  consider(p.code+':'+id,y,x,radius);
 consider('BC:vancouver-island',48.43,-123.37,35);
 consider('AB',51.05,-114.07,120);
 consider('AB',53.55,-113.49,120);
 consider('ON',43.65,-79.38,80);
 consider('ON',45.42,-75.7,20);
 consider('QC',45.5,-73.57,65);
 consider('QC',46.81,-71.21,65);
 return result;
}
