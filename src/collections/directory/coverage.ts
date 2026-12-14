export const nationwide = '全国'
export const regions = [
  [nationwide, '全国（加拿大）'],
  ['不列颠哥伦比亚省', 'BC · 不列颠哥伦比亚省'],
  ['阿尔伯塔省', 'AB · 阿尔伯塔省'],
  ['萨斯喀彻温省', 'SK · 萨斯喀彻温省'],
  ['曼尼托巴省', 'MB · 曼尼托巴省'],
  ['安大略省', 'ON · 安大略省'],
  ['魁北克省', 'QC · 魁北克省'],
  ['新不伦瑞克省', 'NB · 新不伦瑞克省'],
  ['新斯科舍省', 'NS · 新斯科舍省'],
  ['爱德华王子岛省', 'PE · 爱德华王子岛省'],
  ['纽芬兰与拉布拉多省', 'NL · 纽芬兰与拉布拉多省'],
  ['育空地区', 'YT · 育空地区'],
  ['西北地区', 'NT · 西北地区'],
  ['努纳武特地区', 'NU · 努纳武特地区'],
].map(([value, label]) => ({ value, label }))

export function selection(values: string[]) {
  if (values.at(-1) === nationwide) return nationwide
  return values.filter((v) => v !== nationwide).join('、')
}
export function validCoverage(raw: string) {
  const values = raw.split('、')
  return (
    values.every((v) => regions.some((r) => r.value === v)) &&
    new Set(values).size === values.length &&
    selection(values) === raw
  )
}
