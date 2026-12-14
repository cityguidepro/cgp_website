// Preserve the database enum in existing drafts and version history.
export const warehouse = '海外仓与家庭仓'
export const categoryLabel = (key: string) => (key === warehouse ? '仓库' : key)
export const catalog: Record<string, string[]> = {
  仓库: ['海外仓', '家庭仓', '一件代发', 'FBA 转运', '换标', '退货检测'],
  国际物流: ['海运', '空运', '铁路运输', '快递', '清关', '货代'],
  本地配送: ['同城配送', '上门取件', '末端配送', '大件配送', '冷链配送'],
  电商技术: ['物流平台', '网站开发', '系统集成', '库存同步', '订单管理'],
  品牌与设计: ['品牌设计', '包装设计', '商品设计', '网页设计'],
  营销运营: ['店铺运营', '广告投放', 'SEO', '社媒运营', '营销推广'],
  内容制作: ['商品摄影', '短视频', '文案', '直播', '摄影摄像'],
  财税与法律: ['记账', '税务咨询', '法律服务', '平台对账', '财税服务'],
  本地销售: ['本地经销', '渠道拓展', '门店试销', '批发'],
  售后服务: ['退货处理', '检测', '维修', '客服外包'],
}
const aliases: Record<string, string[]> = {
  物流平台: ['运费比价', '批量打单', '运单打印'],
  订单管理: ['订单导入'],
  网站开发: ['建站'],
  品牌设计: ['品牌视觉'],
  本地经销: ['经销'],
  末端配送: ['末端派送'],
  海外仓: ['overseas warehouse'],
  家庭仓: ['home warehouse'],
}
export function classify(key: string, services: string[], name: string) {
  const terms = [...services, name].map((s) => s.toLowerCase())
  return (catalog[categoryLabel(key)] || []).filter((tag) =>
    [tag, ...(aliases[tag] || [])].some((word) =>
      terms.some((term) => term.includes(word.toLowerCase()))
    )
  )
}

// The legacy enum groups home and commercial warehouses together.
export function privateWarehouse(p: {
  [key: string]: unknown
  category?: string
  name?: string
  services?: string
  intro?: string
}) {
  const text = [p.name, p.services, p.intro].join(' ')
  return (
    /家庭\s*[仓倉]|住宅[仓倉]|home(?:[- ]based)?[- ]warehous|residential warehouse/i.test(
      text
    ) ||
    (p.category === warehouse &&
      !/海外[仓倉]|overseas warehouse/i.test([p.name, p.services].join(' ')))
  )
}
