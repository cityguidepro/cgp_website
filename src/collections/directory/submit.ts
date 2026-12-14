import { categoryLabel, classify, privateWarehouse } from './catalog'
import { timingSafeEqual } from 'node:crypto'
import { sql } from '@payloadcms/db-postgres'
import type { Endpoint } from 'payload'
import { collect } from './extract'
import { officialURL, siteKey } from './fetch'

export const submitProvider: Endpoint = {
  path: '/submit',
  method: 'post',
  handler: async (req) => {
    const key = process.env.CGP_SUBMIT_SECRET
    const supplied = Buffer.from(req.headers.get('x-cgp-submit') || '')
    if (
      !key ||
      key.length < 32 ||
      Buffer.byteLength(key) !== supplied.length ||
      !timingSafeEqual(Buffer.from(key), supplied)
    )
      return new Response(null, { status: 403 })
    const body = await req.json?.().catch(() => null)
    // IDs are verified by the main site's signed, HttpOnly receipt cookie.
    if (body?.action === 'receipts') {
      if (
        !Array.isArray(body.ids) ||
        body.ids.length > 50 ||
        !body.ids.every((n: unknown) => Number.isSafeInteger(n))
      )
        return new Response(null, { status: 400 })
      const { docs } = await req.payload.find({
        collection: 'cgp-providers',
        req,
        overrideAccess: true,
        draft: true,
        where: { id: { in: body.ids } },
        depth: 0,
        limit: 50,
      })
      const split = (s?: string | null) =>
        Array.from(
          new Set(
            (s || '')
              .split(/[,，、;；\n]/)
              .map((t) => t.trim())
              .filter(Boolean)
          )
        )
      const cards = docs
        .filter(
          (p) => p._status === 'draft' && !p.reviewedAt && p.website && p.name
        )
        .map((p) => {
          const services = split(p.services)
          return {
            id: p.id,
            name: p.name,
            website: p.website,
            avatar: (p.evidence as { avatar?: string } | null)?.avatar,
            category: p.category ? categoryLabel(p.category) : '分类待确认',
            subcategories: p.category
              ? classify(p.category, services, p.name)
              : [],
            services,
            languages: split(p.languages),
            coverage: p.coverage || '',
            intro:
              privateWarehouse(p) && p.address?.trim()
                ? p.intro?.replaceAll(p.address.trim(), '') || ''
                : p.intro || '',
            pending: true,
          }
        })
      return Response.json(
        { cards },
        { headers: { 'Cache-Control': 'private, no-store' } }
      )
    }
    let url: URL
    try {
      if (
        typeof body?.url !== 'string' ||
        /\s|\\/.test(body.url.trim()) ||
        (/:\/\//.test(body.url) && !/^https?:\/\//i.test(body.url))
      )
        throw Error()
      url = officialURL(body.url.trim())
      if (
        url.hostname
          .split('.')
          .some(
            (label) =>
              !label ||
              label.length > 63 ||
              label.startsWith('-') ||
              label.endsWith('-')
          )
      )
        throw Error()
    } catch {
      return new Response(null, { status: 400 })
    }
    const domain = siteKey(url)
    const receipt = (published = false, createdId?: string | number) =>
      Response.json(
        { domain, published, createdId },
        { headers: { 'Cache-Control': 'no-store' } }
      )
    const existing = async () =>
      (
        await req.payload.find({
          collection: 'cgp-providers',
          draft: true,
          depth: 0,
          limit: 1,
          req,
          overrideAccess: true,
          where: { domain: { equals: domain } },
          select: { _status: true },
        })
      ).docs[0]
    const found = await existing()
    if (found) return receipt(found._status === 'published')
    let candidate
    try {
      candidate = await collect(url)
      if (
        /^(access denied|just a moment|verify you are human|attention required|forbidden|page not found)/i.test(
          candidate.name
        )
      )
        throw Error()
    } catch {
      return new Response(null, { status: 422 })
    }

    // Serialize only the final check and insert, never external website requests.
    const db = req.payload.db
    const id = await db.beginTransaction()
    if (id == null) throw Error('Database transaction unavailable')
    req.transactionID = id
    try {
      const tx = db.sessions?.[id]?.db as typeof db.drizzle
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtext('provider-submit'),hashtext(${domain}))`
      )
      const duplicate = await existing()
      let createdId: string | number | undefined
      if (!duplicate) {
        const created = await req.payload.create({
          collection: 'cgp-providers',
          req,
          overrideAccess: true,
          draft: true,
          data: {
            ...candidate,
            evidence: { ...candidate.evidence, importSource: '商家自主提交' },
            showEmail: false,
            showWechat: false,
            showPhone: false,
            reviewed: false,
            _status: 'draft',
          },
        })
        createdId = created.id
      }
      await db.commitTransaction(id)
      return receipt(duplicate?._status === 'published', createdId)
    } catch (err) {
      await db.rollbackTransaction(id)
      throw err
    } finally {
      delete req.transactionID
    }
  },
}
