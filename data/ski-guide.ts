import { resortCards } from './resort-cards';
export const quickFilters = ['Overall All', 'Terrain Expert', 'Terrain Park', 'Beginner', 'Family Friendly'] as const;
export type QuickFilter = typeof quickFilters[number];

const destinations: [string,string,string[],Exclude<QuickFilter,'Overall All'>[]][] = [
 ['Grouse Mountain','North Vancouver',['greater-vancouver'],['Terrain Park', 'Beginner']],
 ['Mount Seymour','North Vancouver',['greater-vancouver'],['Beginner', 'Family Friendly']],
 ['Cypress Mountain','West Vancouver',['greater-vancouver','sea-to-sky'],['Terrain Expert', 'Terrain Park']],
 ['Whistler Blackcomb','Whistler',['sea-to-sky'],['Terrain Expert', 'Terrain Park', 'Family Friendly']],
 ['Sun Peaks','Sun Peaks',['thompson'],['Beginner', 'Family Friendly']],
 ['Big White','Kelowna',['okanagan'],['Terrain Expert', 'Family Friendly']],
];
// Local previews only. Prices and terrain are illustrative.
const rentalExamples = destinations.map(([name,city,regions,features],index)=>({
 id:index+1,name,city,regions,features,province:'BC',country:'CA',address:name+' · '+city+', BC',
 type:['初级道','中级道','高级道'][index%3],zones:index%3+1,
 numericPrice:60+index*20,price:'$'+(60+index*20),night:index<3,
}));
export const rentalProperties=rentalExamples.map(r=>({...r,id:r.id+100,numericPrice:r.numericPrice/2,price:'$'+r.numericPrice/2+'/天'}));

// Keep the existing listing and rental views compatible with the directory.
export const resorts = resortCards.map(r=>({
 ...r, country:r.countryCode,province:r.provinceCode,regions:r.regionIds,
 address:r.name+' · '+r.city+', '+r.provinceCode,
 night:r.nightSkiing,
}));
