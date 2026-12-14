import { catalog, warehouse } from './catalog'

export type Seed = {
  url: string
  name: string
  category: string
  services: string
}
export function parseBatch(raw: string): Seed[] {
  const input = raw.replace(/^\uFEFF/, '').trim()
  if (!input) return []
  const sep = input.split('\n')[0].includes('\t') ? '\t' : ','
  const rows: string[][] = []
  let row: string[] = [],
    cell = '',
    quoted = false
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (ch === '"') {
      if (quoted && input[i + 1] === '"') {
        cell += '"'
        i++
      } else quoted = !quoted
    } else if (!quoted && (ch === sep || ch === '\n')) {
      row.push(cell.trim())
      cell = ''
      if (ch === '\n') {
        if (row.some(Boolean)) rows.push(row)
        row = []
      }
    } else cell += ch
  }
  if (quoted) throw Error('CSV 引号未闭合')
  rows.push([...row, cell.trim()])
  const header = rows[0].map((v) => v.toLowerCase())
  const idx = (...names: string[]) => header.findIndex((x) => names.includes(x))
  const u = idx('官网', '官网地址', '网站', 'url', 'website')
  if (u >= 0) rows.shift()
  if (rows.length > 100) throw Error('每次最多 100 行，请拆分文件')
  return rows.map((r, i) => {
    const url = r[u < 0 ? 0 : u] || ''
    const get = (...keys: string[]) => (u < 0 ? '' : r[idx(...keys)] || '')
    const category = get('建议主分类', '主分类', 'category')
    if (category && category !== warehouse && !Object.hasOwn(catalog, category))
      throw Error('第 ' + (i + 1) + ' 条主分类无效')
    try {
      const link = new URL(/^https?:\/\//i.test(url) ? url : 'https://' + url)
      if (
        !url ||
        !link.hostname.includes('.') ||
        link.username ||
        link.password ||
        link.port ||
        !/^https?:$/.test(link.protocol) ||
        /\s/.test(url) ||
        (url.includes('://') && !/^https?:\/\//i.test(url))
      )
        throw Error()
    } catch {
      throw Error('第 ' + (i + 1) + ' 条官网无效，请检查网址或 CSV 表头')
    }
    return {
      url,
      name: get('名称', '服务商名称', 'name'),
      category: category === '仓库' ? warehouse : category,
      services: get('候选服务', '服务项目', 'services'),
    }
  })
}
