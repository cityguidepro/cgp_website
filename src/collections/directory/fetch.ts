import { lookup } from 'node:dns/promises'
import { get } from 'node:https'
import { isIP } from 'node:net'
import ipaddr from 'ipaddr.js'
import robots from 'robots-parser'

const agent = 'CGPDirectory'
export function officialURL(raw: string) {
  if (!raw || raw.length > 1024) throw Error('请填写官网域名')
  const url = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw)
  if (
    url.username ||
    url.password ||
    url.port ||
    !/^https?:$/.test(url.protocol) ||
    !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname) ||
    isIP(url.hostname)
  )
    throw Error('只支持公开官网域名')
  url.protocol = 'https:'
  url.hash = ''
  url.search = ''
  return url
}

export const siteKey = (url: URL) => url.hostname.replace(/^www\./, '')
export function publicIP(ip: string) {
  return (
    isIP(ip) === 4 &&
    ipaddr.parse(ip).range() === 'unicast' &&
    !ip.startsWith('192.0.0.')
  )
}

// Pin each request to its checked address, retaining the original hostname for TLS.
async function read(url: URL, signal: AbortSignal) {
  const ips = await lookup(url.hostname, { family: 4, all: true })
  if (!ips.length || !ips.every((x) => publicIP(x.address)))
    throw Error('无法访问该地址')
  return new Promise<{ status: number; location?: string; body: string }>(
    (resolve, reject) => {
      const req = get(
        url,
        {
          agent: false,
          family: 4,
          signal,
          lookup: (_host, _opts, cb) => cb(null, ips[0].address, 4),
          headers: {
            'User-Agent': agent + '/1.0',
            Accept: 'text/html,text/plain',
            'Accept-Encoding': 'identity',
          },
        },
        (res) => {
          const status = res.statusCode || 0
          if (status !== 200) {
            resolve({ status, location: res.headers.location, body: '' })
            res.destroy()
            return
          }
          if (
            !/^text\/(html|plain)\b/i.test(res.headers['content-type'] || '')
          ) {
            res.destroy()
            reject(Error('网页格式不支持'))
            return
          }
          const chunks: Buffer[] = []
          let length = 0
          res.on('error', reject)
          res.on('data', (chunk: Buffer) => {
            length += chunk.length
            if (length > 1500000) res.destroy(Error('页面过大'))
            else chunks.push(chunk)
          })
          res.on('end', () =>
            resolve({ status, body: Buffer.concat(chunks).toString('utf8') })
          )
        }
      )
      req.on('error', reject)
    }
  )
}

export function reader(start: URL) {
  const signal = AbortSignal.timeout(18000)
  const cache = new Map<string, ReturnType<typeof robots>>()
  async function request(
    url: URL,
    policy = false,
    remaining = 3
  ): Promise<{ url: URL; body: string }> {
    if (siteKey(url) !== siteKey(start) || remaining < 0)
      throw Error('官网重定向无法确认')
    if (!policy) {
      if (!cache.has(url.origin)) {
        const rules = await request(new URL('/robots.txt', url), true)
        cache.set(url.origin, robots(url.origin + '/robots.txt', rules.body))
      }
      if (cache.get(url.origin)?.isAllowed(url.href, agent) === false)
        throw Error('网站禁止自动读取此页面')
    }
    const result = await read(url, signal)
    if (result.status >= 300 && result.status < 400 && result.location) {
      const target = officialURL(new URL(result.location, url).href)
      return request(target, policy, remaining - 1)
    }
    if (policy && [404, 410].includes(result.status)) return { url, body: '' }
    if (result.status !== 200) throw Error('无法读取官网')
    return { url, body: result.body }
  }
  return (url: URL) => request(url)
}
