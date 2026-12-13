export const coverageOptions = [
  ['加拿大全境', /加拿大全境|全[国國]|nationwide|^Canada$/i],
  ['阿尔伯塔省', /阿[尔爾]伯塔|亞伯達|Alberta|^AB$/i],
  ['不列颠哥伦比亚省', /不列[颠顛]哥[伦倫]比[亚亞]|卑[诗詩]|大[温溫]|British Columbia|Vancouver|^BC$/i],
  ['曼尼托巴省', /曼尼托巴|曼尼[托拓]巴|Manitoba|^MB$/i],
  ['新不伦瑞克省', /新不[伦倫]瑞克|New Brunswick|^NB$/i],
  ['纽芬兰与拉布拉多省', /[纽紐]芬[兰蘭]|Newfoundland|Labrador|^NL$/i],
  ['新斯科舍省', /新斯科[舍捨]|Nova Scotia|^NS$/i],
  ['安大略省', /安大略|安省|大多地[区區]|Ontario|Toronto|^ON$/i],
  ['爱德华王子岛省', /[爱愛]德[华華]王子[岛島]|Prince Edward Island|^PEI?$/i],
  ['魁北克省', /魁北克|魁省|Qu[eé]bec|^QC$/i],
  ['萨斯喀彻温省', /[萨薩]斯喀[彻徹][温溫]|Saskatchewan|^SK$/i],
] as const;

export const languageOptions = [
  ['英语', /英[语語文]|English|^en$/i],
  ['法语', /法[语語文]|French|français|^fr$/i],
  ['普通话', /普通[话話]|Mandarin|^cmn$/i],
  ['粤语', /[粤粵][语語]|廣東話|广东话|Cantonese|^yue$/i],
] as const;

export function matchesDirectoryFilter(
  options: readonly (readonly [string, RegExp])[],
  selection: string,
  labels: string[],
) {
  if (!selection) return true;
  const pattern = options.find(([label]) => label === selection)?.[1];
  return Boolean(pattern && labels.some((label) => pattern.test(label.trim())));
}
