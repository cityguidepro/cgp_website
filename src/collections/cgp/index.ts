import type { CollectionConfig } from 'payload'
import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import { isAdmin } from '../../access/roles'
export { CgpSections, KnowledgeSections } from './Sections'

function articles(
  slug: 'cgp-documents' | 'cgp-knowledge',
  directory: 'cgp-sections' | 'knowledge-sections',
  label: string
): CollectionConfig {
  return {
    slug,
    labels: { singular: label, plural: label },
    admin: {
      group: false, // Grouped with publishing tools in OfficialNav
      useAsTitle: 'title',
      defaultColumns: ['title', 'section', '_status', 'updatedAt'],
    },
    versions: { drafts: true },
    access: {
      read: isAdmin,
      readVersions: isAdmin,
      create: isAdmin,
      update: isAdmin,
      delete: isAdmin,
    },
    fields: [
      { name: 'title', type: 'text', label: '标题', required: true },
      {
        name: 'slug',
        type: 'text',
        label: '网址标识',
        unique: true,
        required: true,
        admin: {
          description: '使用中文、英文、数字和短横线。修改后原链接会失效。',
        },
        validate: (value: unknown) =>
          (typeof value === 'string' &&
            /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u.test(value) &&
            value.length <= 100) ||
          '请检查网址标识',
      },
      {
        name: 'section',
        type: 'relationship',
        label: '目录',
        relationTo: directory,
        required: true,
        admin: {
          allowCreate: true,
          allowEdit: true,
          components: {
            Description:
              directory === 'cgp-sections'
                ? '/admin/SectionSettings'
                : '/admin/KnowledgeSettings',
          },
        },
      },
      {
        name: 'sortOrder',
        type: 'number',
        label: '排序（小数在前）',
        defaultValue: 0,
      },
      { name: 'summary', type: 'textarea', label: '摘要' },
      { name: 'content', type: 'richText', label: '正文', required: true },
    ],
    endpoints: [
      {
        path: '/published',
        method: 'get',
        handler: async (req) => {
          // Never pass client-supplied filters, user context or draft flags to this public feed.
          const result = await req.payload.find({
            collection: slug,
            overrideAccess: true,
            draft: false,
            where: { _status: { equals: 'published' } },
            sort: ['sortOrder', 'id'],
            pagination: false,
            depth: 0,
          })
          const documents = result.docs.map((d) => ({
            id: d.id,
            slug: d.slug,
            title: d.title,
            summary: d.summary || '',
            section_id: Number(d.section),
            update_time: Math.floor(Date.parse(d.updatedAt) / 1000),
            content: convertLexicalToHTML({
              data: d.content,
              disableContainer: true,
            }),
          }))
          const tree = await req.payload.find({
            collection: directory,
            overrideAccess: true,
            sort: ['sortOrder', 'id'],
            pagination: false,
            depth: 0,
          })
          const sections = tree.docs.map((s) => ({
            id: s.id,
            parent_id: Number(s.parent || 0),
            title: s.title,
            slug: s.slug || 'section-' + s.id,
            sort_order: s.sortOrder,
          }))
          return Response.json(
            { documents, sections },
            { headers: { 'Cache-Control': 'no-store' } }
          )
        },
      },
    ],
  }
}

export const CgpDocuments = articles(
  'cgp-documents',
  'cgp-sections',
  '社区文档'
)
export const CgpKnowledge = articles(
  'cgp-knowledge',
  'knowledge-sections',
  '知识中心 Knowledge'
)
