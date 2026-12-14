import { coverageFor, languageFor, platformServices } from './signals'
import { load } from 'cheerio'
import { officialURL, reader, siteKey } from './fetch'

const rules = {
  海外仓与家庭仓: {
    海外仓: /海外仓|overseas warehouse/i,
    家庭仓: /家庭仓|home warehouse/i,
    仓储: /仓储|海外仓|家庭仓|warehous|\b3pl\b/i,
    一件代发: /fulfill?ment|一件代发/i,
    换标: /\bre-?label|换标/i,
    'FBA 转运': /fba prep|fba 转运/i,
  },
  国际物流: {
    海运: /ocean freight|sea freight|海运/i,
    空运: /air freight|空运/i,
    清关: /customs (clearance|broker)|清关/i,
    货代: /freight forward|货代/i,
  },
  本地配送: { 末端配送: /last[ -]mile|courier|同城配送/i },
  电商技术: {
    网站开发: /web development|建站/i,
    系统集成: /system integration|系统集成/i,
  },
  品牌与设计: { 品牌设计: /branding|graphic design|品牌设计/i },
  营销运营: { 营销推广: /digital marketing|\bSEO\b|广告投放/i },
  内容制作: { 摄影摄像: /photography|video production|商品摄影/i },
  财税与法律: {
    财税服务: /accounting|tax services|税务/i,
    法律服务: /legal services|law firm|法律咨询/i,
  },
  本地销售: { 本地经销: /wholesale|distributor|经销商/i },
  售后服务: {
    维修: /repair services|维修服务/i,
    退货处理: /returns management|退货处理/i,
  },
}
export const categories = Object.keys(rules)
export const emailPattern = /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i
export const phonePattern =
  /^(?:\+?1[ .-]?)?\(?[2-9]\d{2}\)?[ .-]?[2-9]\d{2}[ .-]?\d{4}$/
export function extract(html: string, url: URL) {
  const $ = load(html)
  const facts: Record<string, string[]> = {}
  for (const icon of $('link[rel~="apple-touch-icon"],link[rel~="icon"]')
    .toArray()
    .sort((a, b) => {
      const score = (node: typeof a) =>
        $(node).attr('rel') === 'apple-touch-icon'
          ? 10000
          : parseInt($(node).attr('sizes') || '0') || 0
      return score(b) - score(a)
    })) {
    const href = $(icon).attr('href')
    if (!href) continue
    try {
      const image = new URL(href, url)
      if (
        image.origin === url.origin &&
        !image.username &&
        !image.password &&
        image.protocol === 'https:'
      ) {
        facts.avatar = [image.href]
        break
      }
    } catch {
      continue
    }
  }
  function put(field: string, v: unknown) {
    if (typeof v !== 'string') return
    const s = v.replace(/\s+/g, ' ').trim().slice(0, 500)
    if (
      !s ||
      (field === 'email' && !emailPattern.test(s)) ||
      (field === 'phone' && !phonePattern.test(s))
    )
      return
    const list = (facts[field] ??= [])
    if (list.length < 16 && !list.includes(s)) list.push(s)
  }
  for (const tag of $('script[type="application/ld+json"]').toArray()) {
    try {
      const raw = JSON.parse($(tag).text())
      for (const item of [raw].flat().flatMap((x) => x?.['@graph'] || x)) {
        if (
          !/Organization|Business|Corporation|Store|Service|Company|ContactPoint/i.test(
            String(item?.['@type'])
          )
        )
          continue
        put('name', item.name)
        put('intro', item.description)
        for (const a of [item.address].flat()) {
          if (typeof a === 'string') put('address', a)
          else if (a?.streetAddress)
            put(
              'address',
              [
                a.streetAddress,
                a.addressLocality,
                a.addressRegion,
                a.postalCode,
                a.addressCountry?.name || a.addressCountry,
              ]
                .filter((v) => typeof v === 'string' && v.trim())
                .join(', ')
            )
        }
        for (const c of [item, ...[item.contactPoint].flat()]) {
          put('phone', c?.telephone)
          put('email', c?.email)
          for (const lang of [c?.availableLanguage].flat()) {
            const raw = lang?.name || lang
            if (typeof raw === 'string')
              for (const word of raw.split(/[,;/、]| and /i))
                put('languages', languageFor(word))
          }
          for (const area of [c?.areaServed].flat())
            put('area', area?.name || area)
        }
        put('logo', item.logo?.url || item.logo)
      }
    } catch {
      continue
    }
  }
  put('name', $('meta[property="og:site_name"]').attr('content'))
  put(
    'name',
    $('title')
      .first()
      .text()
      .split(/\s+[|–—-]\s+/)
      .find((s) => !/^(home|contact us|about us)$/i.test(s.trim()))
  )
  put(
    'intro',
    $('meta[name="description"],meta[property="og:description"]')
      .first()
      .attr('content')
  )
  const logo = $('img[alt*="logo" i],img[src*="logo" i]').first().attr('src')
  if (logo && !logo.startsWith('data:')) {
    try {
      put('logo', officialURL(new URL(logo, url).href).href)
    } catch {}
  }
  $('script,style,noscript,svg,template').remove()
  const links = new Map<string, URL>()
  for (const a of $('a[href]').toArray().slice(0, 500)) {
    const href = $(a).attr('href')!.trim()
    if (/^mailto:/i.test(href)) put('email', href.slice(7).split('?')[0])
    if (/^tel:/i.test(href)) put('phone', href.slice(4))
    if (!href || href.startsWith('#')) continue
    try {
      const link = officialURL(new URL(href, url).href)
      if (siteKey(link) !== siteKey(url)) {
        if (
          /(^|\.)(linkedin.com|instagram.com|facebook.com)$/.test(link.hostname)
        )
          put('social', link.href)
        continue
      }
      const key = (link.pathname + ' ' + $(a).text()).match(
        /contact|locations?|services?|about|联系我们|服务|关于/i
      )?.[0]
      if (/terms|privacy|blog|articles/i.test(link.pathname)) continue
      if (key && link.href !== url.href && !links.has(key.toLowerCase()))
        links.set(key.toLowerCase(), link)
    } catch {
      continue
    }
  }
  $('br,p,li,div,address').after(' ')
  $('address').each((_, node) => {
    const line = $(node).text().replace(/\s+/g, ' ').trim()
    if (
      line.length <= 220 &&
      !/@|https?:|\d{3}[-. ]\d{3}[-. ]\d{4}/i.test(line) &&
      /\b[A-Z]\d[A-Z] ?\d[A-Z]\d\b/i.test(line)
    )
      put('address', line)
  })
  const text = $('body').text().replace(/\s+/g, ' ').slice(0, 100000)
  for (const email of text.match(
    /[\w.+-]{1,64}@[\w.-]{1,150}\.[a-z]{2,20}\b/gi
  ) || [])
    put('email', email)
  for (const phone of text.match(
    /(?:\+?1[ .-]?)?\(?[2-9]\d{2}\)?[ .-][2-9]\d{2}[ .-]\d{4}\b/g
  ) || [])
    put('phone', phone)
  if (
    !facts.area &&
    /(?:ship(?:ping)?|deliver(?:y|ing)?|service|send parcels) (?:across|throughout) canada\b|canada-wide (?:delivery|shipping)|加拿大全国配送/i.test(
      text
    )
  )
    put('area', 'Canada')
  for (const match of text.matchAll(
    /(?:customer support|customer service|we speak|support available|support in|assistance in)(?: is available)?(?: in)?[: ]+((?:(?:english|french|chinese|mandarin|cantonese|spanish)(?:, | and | & |\/)?){1,6})/gi
  )) {
    for (const word of match[1].split(/, | and | & |\//i))
      put('languages', languageFor(word))
  }
  const identity = [
    $('title').text(),
    $('h1').first().text(),
    ...(facts.name || []),
    ...(facts.intro || []),
  ].join(' ')
  const platform = platformServices(identity, identity + ' ' + text)
  if (platform.length) {
    put('categories', '电商技术')
    for (const item of platform) put('platform', item)
    facts.services = platform
  } else
    for (const [cat, services] of Object.entries(rules))
      for (const [service, pattern] of Object.entries(services)) {
        if (pattern.test(text + ' ' + (facts.intro || []).join(' '))) {
          put('categories', cat)
          put('services', service)
        }
      }
  const priority = (link: URL) =>
    /about|关于/i.test(link.pathname)
      ? 3
      : /contact|联系/i.test(link.pathname)
        ? 2
        : /service|服务/i.test(link.pathname)
          ? 1
          : 0
  return {
    facts,
    links: [...new Set(links.values())].sort(
      (a, b) => priority(b) - priority(a)
    ),
  }
}

export async function collect(start: URL) {
  const read = reader(start)
  const home = await read(start)
  const first = extract(home.body, home.url)
  const sources = [{ url: home.url.href, ...first.facts }]
  const skipped: string[] = []
  for (const link of first.links.slice(0, 3)) {
    try {
      const page = await read(link)
      sources.push({
        url: page.url.href,
        ...extract(page.body, page.url).facts,
      })
    } catch {
      skipped.push(link.href)
    }
  }
  return summarize(home.url, sources, skipped)
}
export function summarize(
  url: URL,
  sources: ({ url: string } & Record<string, string | string[]>)[],
  skipped: string[]
) {
  const all = (key: string) => [
    ...new Set(sources.flatMap((s) => s[key] || [])),
  ]
  const platform = all('platform')
  const services = platform.length
    ? platform.filter((s) => s !== '运单打印' || !platform.includes('批量打单'))
    : all('services')
  return {
    website: url.href,
    name: all('name')[0] || url.hostname,
    coverage: coverageFor(all('area')),
    languages: all('languages').join('、'),
    address: all('address')[0],
    intro: all('intro')[0],
    email: all('email')[0],
    phone: all('phone')[0],
    category: platform.length
      ? '电商技术'
      : (all('categories')[0] as keyof typeof rules | undefined),
    services: services.join('、'),
    evidence: {
      avatar: all('avatar')[0] || new URL('/favicon.ico', url).href,
      collectedAt: new Date().toISOString(),
      sources,
      skipped,
    },
  }
}
