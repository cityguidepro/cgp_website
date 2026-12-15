import { submitProvider } from './submit'
import { catalog, categoryLabel, classify, privateWarehouse } from './catalog'
import { validCoverage } from './coverage'
import { APIError, type CollectionConfig, type Field } from 'payload'
import { isAdmin } from '../../access/roles'
import { categories, collect, emailPattern, phonePattern } from './extract'
import { officialURL, siteKey } from './fetch'

const statuses = ['需先确认', '可接单', '暂停接单']
const split = (s: string) =>
  s
    .split(/[,，、;；\n]/)
    .map((x) => x.trim())
    .filter(Boolean)
const field = (name: string, label: string, required = false): Field => ({
  name,
  label,
  type: 'text',
  required,
})
const slug = 'cgp-providers'
export const Providers: CollectionConfig = {
  slug,
  labels: { singular: '服务商', plural: '服务商目录' },
  admin: {
    group: false, // Grouped with publishing tools in OfficialNav
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'coverage', '_status', 'updatedAt'],
    components: { beforeListTable: ['/admin/ImportProvider'] },
  },
  access: {
    create: isAdmin,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
    readVersions: isAdmin,
  },
  versions: { drafts: true },
  fields: [
    {
      name: '_status',
      type: 'select',
      label: '审核状态',
      options: [
        { label: '待审核', value: 'draft' },
        { label: '已上线', value: 'published' },
      ],
      admin: { components: { Cell: '/admin/ProviderStatus' } },
    },
    field('address', '营业地址（选填，请核对后授权）'),
    {
      name: 'showAddress',
      type: 'checkbox',
      label: '授权公开营业地址（家庭仓不展示地址）',
      defaultValue: false,
    },
    field('name', '服务商名称', true),
    field('website', '官网 HTTPS 地址', true),
    {
      name: 'refreshProvider',
      type: 'ui',
      admin: { components: { Field: '/admin/RefreshProvider' } },
    },
    { name: 'domain', type: 'text', index: true, admin: { hidden: true } },
    {
      name: 'category',
      label: '主分类',
      type: 'select',
      options: categories.map((value) => ({
        label: categoryLabel(value),
        value,
      })),
      required: true,
    },
    field('services', '服务项目（用顿号分隔）', true),
    // Keep old version columns private without discarding historical data.
    { name: 'city', type: 'text', hidden: true },
    {
      name: 'coverage',
      type: 'text',
      label: '服务覆盖范围',
      required: true,
      admin: { components: { Field: '/admin/CoverageSelect' } },
    },
    field('languages', '沟通语言（用顿号分隔）', true),
    {
      name: 'intro',
      label: '简介（请审核官网原文）',
      type: 'textarea',
      required: true,
    },
    {
      name: 'availability',
      type: 'select',
      options: statuses,
      hidden: true,
    },
    { name: 'price', type: 'text', hidden: true },
    field('suitableFor', '适用业务或品类（选填，公开）'),
    field('restrictions', '服务限制或不接品类（选填，公开）'),
    field('minimumOrder', '最低数量（选填，请注明单位，公开）'),
    field('turnaround', '处理时效（选填，请注明起算条件，公开）'),
    field('email', '候选商务邮箱'),
    {
      name: 'showEmail',
      type: 'checkbox',
      label: '授权公开邮箱',
      defaultValue: false,
    },
    field('phone', '候选商务电话'),
    {
      name: 'showPhone',
      type: 'checkbox',
      label: '授权公开电话',
      defaultValue: false,
    },
    field('wechat', '商务微信'),
    {
      name: 'showWechat',
      type: 'checkbox',
      label: '授权公开微信',
      defaultValue: false,
    },
    {
      name: 'evidence',
      label: '采集依据（仅后台，按网址列出候选值及未读取页面）',
      type: 'json',
      admin: { readOnly: true },
    },
    {
      name: 'authorization',
      label: '资料来源及公开授权记录（仅后台）',
      type: 'textarea',
      required: true,
    },
    {
      name: 'reviewed',
      type: 'checkbox',
      label:
        '本次发布已人工核对服务、价格、官网和授权，确认不含私人地址或未授权信息',
      defaultValue: false,
    },
    {
      name: 'reviewer',
      type: 'text',
      label: '最近发布人',
      admin: { readOnly: true },
    },
    {
      name: 'reviewedAt',
      type: 'date',
      label: '最近发布时间',
      admin: { readOnly: true },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req }) => {
        const doc = { ...originalDoc, ...data }
        const invalid = (message: string) => {
          throw new APIError(message, 400)
        }
        if (doc.website) {
          try {
            const url = officialURL(doc.website)
            data.domain = siteKey(url)
            data.website = url.href
          } catch {
            invalid('请填写有效的官网域名')
          }
        }
        data.reviewer = originalDoc?.reviewer || null
        data.reviewedAt = originalDoc?.reviewedAt || null
        const approved = data.reviewed === true
        data.reviewed = false
        if (privateWarehouse(doc)) data.showAddress = false
        if (doc._status !== 'published') return data
        if (!approved || req.user?.role !== 'super-admin')
          invalid('请人工核对后勾选本次发布确认')
        for (const key of [
          'website',
          'name',
          'intro',
          'services',
          'languages',
          'coverage',
          'authorization',
          'category',
        ]) {
          if (typeof doc[key] !== 'string' || !doc[key].trim())
            invalid('请补全发布必填字段')
        }
        if (!validCoverage(doc.coverage))
          invalid('请选择全国或有效的省份、地区')
        if (!split(doc.services).length || !split(doc.languages).length)
          invalid('请填写有效的服务项目及语言')
        if (!privateWarehouse(doc) && doc.showAddress && !doc.address?.trim())
          invalid('请填写公开营业地址')
        if (doc.showEmail && !emailPattern.test(doc.email || ''))
          invalid('请检查公开邮箱')
        if (doc.showPhone && !phonePattern.test(doc.phone || ''))
          invalid('请检查公开电话')
        if (doc.showWechat && !doc.wechat?.trim()) invalid('请填写公开微信号')
        data.reviewer = String(req.user?.id)
        data.reviewedAt = new Date().toISOString()
        return data
      },
    ],
  },
  endpoints: [
    submitProvider,
    {
      path: '/import-site',
      method: 'post',
      handler: async (req) => {
        if (
          req.user?.role !== 'super-admin' ||
          req.headers.get('x-directory-import') !== '1'
        )
          return Response.json({ error: '仅限社区管理员' }, { status: 403 })
        const input = await req.json?.().catch(() => null)
        let url: URL
        try {
          url = officialURL(String(input?.url || '').trim())
        } catch {
          return Response.json(
            { error: '请输入有效官网域名或 HTTPS 地址' },
            { status: 400 }
          )
        }
        const batch = input?.batch === true && input?.preview !== true
        const value = (key: string) =>
          batch && typeof input[key] === 'string'
            ? input[key].trim().slice(0, 500)
            : ''
        const name = value('name'),
          category = value('category'),
          services = value('services')
        if (category && !categories.includes(category))
          return Response.json({ error: '主分类无效' }, { status: 400 })
        const find = async () =>
          (
            await req.payload.find({
              collection: slug,
              depth: 0,
              draft: true,
              overrideAccess: false,
              req,
              limit: 1,
              where: name
                ? {
                    or: [
                      { domain: { equals: siteKey(url) } },
                      { name: { equals: name } },
                    ],
                  }
                : { domain: { equals: siteKey(url) } },
            })
          ).docs[0]
        const duplicate = (id: number | string) =>
          Response.json({ id, existing: true })
        if (input?.preview !== true) {
          const existing = await find()
          if (existing) return duplicate(existing.id)
        }
        let candidate
        let incomplete = false
        try {
          candidate = await collect(url)
          if (
            batch &&
            /^(access denied|just a moment|verify you are human|attention required|forbidden|page not found)/i.test(
              candidate.name
            )
          )
            throw Error('blocked')
        } catch {
          if (!name)
            return Response.json(
              { error: '未能读取官网，请核对网址或访问限制。' },
              { status: 422 }
            )
          incomplete = true
          candidate = {
            website: url.href,
            name,
            address: undefined,
            category: undefined,
            services: '',
            languages: '',
            coverage: '',
            evidence: {
              collectedAt: new Date().toISOString(),
              sources: [],
              skipped: [url.href],
            },
          }
        }
        if (input?.preview === true) {
          const { category, services, coverage, languages, address, evidence } =
            candidate
          return Response.json({
            values: { category, services, coverage, languages, address },
            evidence,
          })
        }
        const raced = await find()
        if (raced) return duplicate(raced.id)
        const draft = await req.payload.create({
          collection: slug,
          req,
          overrideAccess: false,
          draft: true,
          data: {
            ...candidate,
            name: name || candidate.name,
            category: (category ||
              candidate.category) as typeof candidate.category,
            services: services || candidate.services,
            evidence: batch
              ? {
                  ...candidate.evidence,
                  importSource: 'CSV / URL',
                  incomplete,
                  seed: { name, category, services },
                }
              : candidate.evidence,
            reviewed: false,
            showEmail: false,
            showPhone: false,
            showWechat: false,
            _status: 'draft',
          },
        })
        return Response.json({
          id: draft.id,
          incomplete,
          skipped: candidate.evidence.skipped.length,
        })
      },
    },
    {
      path: '/published',
      method: 'get',
      handler: async (req) => {
        const { docs } = await req.payload.find({
          collection: slug,
          draft: false,
          overrideAccess: true,
          depth: 0,
          pagination: false,
          where: { _status: { equals: 'published' } },
          sort: 'name',
        })
        const providers = docs.map((p) => ({
          id: p.id,
          name: p.name,
          website: p.website,
          avatar: (p.evidence as { avatar?: string } | null)?.avatar,
          category: categoryLabel(p.category),
          subcategories: classify(p.category, split(p.services), p.name),
          address:
            p.showAddress && !privateWarehouse(p)
              ? p.address?.trim()
              : undefined,
          coverage: p.coverage,
          languages: split(p.languages),
          services: split(p.services),
          intro:
            privateWarehouse(p) && p.address?.trim()
              ? p.intro?.replaceAll(p.address.trim(), '')
              : p.intro,
          reviewedOn: p.reviewedAt?.slice(0, 10),
          suitableFor: p.suitableFor || undefined,
          restrictions: p.restrictions || undefined,
          minimumOrder: p.minimumOrder || undefined,
          turnaround: p.turnaround || undefined,
          email: p.showEmail ? p.email : undefined,
          phone: p.showPhone ? p.phone : undefined,
          wechat: p.showWechat ? p.wechat : undefined,
        }))
        return Response.json(
          { providers, catalog },
          { headers: { 'Cache-Control': 'no-store' } }
        )
      },
    },
  ],
}
