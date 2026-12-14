import { nationwide, regions } from './coverage'

const provinces = [
  'British Columbia',
  'Alberta',
  'Saskatchewan',
  'Manitoba',
  'Ontario',
  'Quebec',
  'New Brunswick',
  'Nova Scotia',
  'Prince Edward Island',
  'Newfoundland and Labrador',
  'Yukon',
  'Northwest Territories',
  'Nunavut',
]
function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}
export function coverageFor(values: string[]) {
  const found = new Set<string>()
  for (const raw of values) {
    const v = normalize(raw)
    if (/^(canada|ca|can|加拿大|全国|canada-wide)$/.test(v)) return nationwide
    const i = provinces.findIndex((p, i) =>
      [
        p.toLowerCase(),
        regions[i + 1].label.slice(0, 2).toLowerCase(),
        regions[i + 1].value,
      ].includes(v.replace(/^ca-/, ''))
    )
    if (i >= 0) found.add(regions[i + 1].value)
  }
  return [...found].join('、')
}
export function languageFor(raw: string) {
  const v = normalize(raw)
  if (/^(en(-\w+)?|english|英语|英文)$/.test(v)) return '英语'
  if (/^(fr(-\w+)?|french|francais|法语)$/.test(v)) return '法语'
  if (/^(zh(-[\w-]+)?|chinese|mandarin|中文|普通话)$/.test(v)) return '中文'
  if (/^(cantonese|yue|粤语)$/.test(v)) return '粤语'
  if (/^(es|spanish|espanol|西班牙语)$/.test(v)) return '西班牙语'
}
const tools: Record<string, RegExp> = {
  运费比价:
    /compar(?:e|ing|ison).{0,45}(?:rates|prices|carriers|shipping)|rate comparison|运费比价/i,
  批量打单:
    /(?:batch|bulk).{0,30}labels|labels.{0,35}(?:batch|one go|bulk)|批量打单/i,
  运单打印:
    /shipping labels?|(?:print|create|generate|one-click).{0,25}labels?|运单打印/i,
  预约取件: /(?:schedule|book|arrange).{0,40}(?:pickup|pick up)|预约取件/i,
  包裹追踪:
    /tracking|track (?:your |the )?(?:parcels|shipments|packages)|包裹追踪/i,
  退货管理: /return labels?|manage returns|tracking and returns|退货管理/i,
  订单导入: /import (?:your )?orders|bring in your orders|订单导入/i,
}
export function platformServices(identity: string, body: string) {
  const services = Object.keys(tools).filter((k) => tools[k].test(body))
  const explicit =
    /shipping platform|multi-carrier shipping|label platform|物流比价平台|打单平台/i.test(
      identity
    )
  const comparison =
    services.includes('运费比价') &&
    services.includes('运单打印') &&
    /compar.{0,40}(carrier|shipping|rate)|运费比价/i.test(identity)
  if (!explicit && !comparison) return []
  return services.filter(
    (s) => s !== '运单打印' || !services.includes('批量打单')
  )
}
