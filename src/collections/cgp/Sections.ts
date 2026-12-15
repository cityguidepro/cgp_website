import { APIError, type CollectionConfig } from 'payload'
import { isAdmin } from '../../access/roles'

function directories(
  slug: 'cgp-sections' | 'knowledge-sections',
  articles: 'cgp-documents' | 'cgp-knowledge',
  label: string
): CollectionConfig {
  return {
    slug,
    labels: { singular: label, plural: label },
    admin: {
      group: false, // Grouped with publishing tools in OfficialNav
      useAsTitle: 'title',
      defaultColumns: ['title', 'parent', 'sortOrder'],
    },
    defaultSort: 'sortOrder',
    access: {
      read: isAdmin,
      create: isAdmin,
      update: isAdmin,
      delete: isAdmin,
    },
    fields: [
      { name: 'title', label: '目录名称', type: 'text', required: true },
      {
        name: 'parent',
        label: '上级目录',
        type: 'relationship',
        relationTo: slug,
        admin: {
          description: '留空作为一级目录。保存后直接更新网站目录。',
          allowCreate: false,
          allowEdit: false,
        },
      },
      {
        name: 'sortOrder',
        label: '排序（小数在前）',
        type: 'number',
        defaultValue: 0,
        required: true,
      },
      { name: 'slug', type: 'text', admin: { hidden: true } },
    ],
    hooks: {
      beforeChange: [
        async ({ data, originalDoc, req }) => {
          if (!data.parent) return data
          const { docs } = await req.payload.find({
            collection: slug,
            req,
            depth: 0,
            pagination: false,
          })
          const parents = new Map(docs.map((s) => [s.id, Number(s.parent)]))
          const seen = new Set<number>([originalDoc?.id])
          let id = Number(data.parent?.id ?? data.parent)
          while (id) {
            if (seen.has(id))
              throw new APIError('上级目录不能是自身或下级目录', 400)
            seen.add(id)
            id = parents.get(id) || 0
          }
          return data
        },
      ],
      beforeDelete: [
        async ({ id, req }) => {
          const children = await req.payload.count({
            collection: slug,
            req,
            where: { parent: { equals: id } },
          })
          const docs = await req.payload.count({
            collection: articles,
            req,
            where: { section: { equals: id } },
          })
          const drafts = await req.payload.find({
            collection: articles,
            req,
            draft: true,
            limit: 1,
            depth: 0,
            where: { section: { equals: id } },
          })
          if (children.totalDocs || docs.totalDocs || drafts.totalDocs)
            throw new APIError('请先移走下级目录、文档及草稿', 400)
        },
      ],
    },
  }
}

export const CgpSections = directories(
  'cgp-sections',
  'cgp-documents',
  '文档目录'
)
export const KnowledgeSections = directories(
  'knowledge-sections',
  'cgp-knowledge',
  '知识目录'
)
