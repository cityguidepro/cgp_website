const records = [
  {
    id: 3, slug: 'cypress-mountain',
    beginnerPercentage: 8, intermediatePercentage: 38, advancedPercentage: 34, expertPercentage: 20,
    name: 'Cypress Mountain', nameZh: '柏树山',
    city: 'West Vancouver', regionIds: ['greater-vancouver','sea-to-sky'],
    summary: '俯瞰豪湾的北岸雪场，除了高山滑雪，还能在林间体验越野滑雪。',
    totalTrails: 61, totalLifts: 6, verticalDrop: 610,
    official: 'https://www.cypressmountain.com/', nightSkiing: true,
    features: ['Terrain Expert','Terrain Park'],
  },
  {
    id: 1, slug: 'grouse-mountain',
    beginnerPercentage: 12, intermediatePercentage: 56, advancedPercentage: 24, expertPercentage: 9,
    name: 'Grouse Mountain', nameZh: '松鸡山',
    city: 'North Vancouver', regionIds: ['greater-vancouver'],
    summary: '从山脚乘缆车上山，入夜后可以沿亮灯雪道滑行，远眺温哥华市区。',
    totalTrails: 34, totalLifts: 6, verticalDrop: 400,
    official: 'https://www.grousemountain.com/', nightSkiing: true,
    features: ['Terrain Park','Beginner'],
  },
  {
    id: 2, slug: 'mt-seymour',
    beginnerPercentage: 21, intermediatePercentage: 62, advancedPercentage: 18, expertPercentage: null,
    name: 'Mt Seymour', nameZh: '西摩山',
    city: 'North Vancouver', regionIds: ['greater-vancouver'],
    summary: '北岸东侧的家庭雪场，可从初学区起步，也有适合练习花式动作的地形公园。',
    totalTrails: 41, totalLifts: 5, verticalDrop: 330,
    official: 'https://mtseymour.ca/', nightSkiing: true,
    features: ['Beginner','Family Friendly','Terrain Park'],
  },
  {
    id: 4, slug: 'whistler-blackcomb',
    beginnerPercentage: 18, intermediatePercentage: 40, advancedPercentage: 35, expertPercentage: 7,
    name: 'Whistler Blackcomb', nameZh: '惠斯勒黑梳山',
    city: 'Whistler', regionIds: ['sea-to-sky'],
    summary: '跨越惠斯勒与黑梳两座山，可搭乘峰间缆车，在高山雪碗与林间雪道间切换。',
    totalTrails: 295, totalLifts: 26, verticalDrop: 1609,
    official: 'https://www.whistlerblackcomb.com/', nightSkiing: false,
    features: ['Terrain Expert','Terrain Park','Family Friendly'],
  },
  {
    id: 7, slug: 'sasquatch-mountain-resort',
    beginnerPercentage: null, intermediatePercentage: null, advancedPercentage: null, expertPercentage: null,
    name: 'Sasquatch Mountain Resort', nameZh: '大脚怪山滑雪度假村',
    city: 'Hemlock Valley', regionIds: ['fraser-valley'],
    summary: '位于菲沙河谷北侧的山谷雪场，家庭出行可安排滑雪和雪圈活动。',
    totalTrails: 34, totalLifts: 4, verticalDrop: 397,
    official: 'https://sasquatchmountain.ca/', nightSkiing: true,
    features: ['Beginner','Family Friendly','Terrain Park'],
  },
];

export const resortCards = records.map(item => {
  const source = item.id === 2 ? 'mount-seymour' : item.slug;
  return {
    ...item, countryCode:'CA', provinceCode:'BC', coverImage:null as string|null,
    activities:['skiing','snowboarding'],
    terrainPark:item.features.includes('Terrain Park'),
    statsUrl:item.id===7?'https://www.skicentral.com/sasquatchmountainresort-skireport.html':
      'https://www.onthesnow.com/british-columbia/'+source+'/ski-resort',
    elevationUrl:item.id===3?'https://www.cypressmountain.com/trail-maps-and-stats':'https://www.skiresort.info/ski-resort/'+(item.id===7?'sasquatch-mountain-hemlock-valley':source)+'/',
  };
});
export type ResortInfo = typeof resortCards[number];
