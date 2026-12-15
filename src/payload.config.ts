import { installSessionWriter } from './access/sessions'
import { Providers } from './collections/directory'
import { CgpDocuments, CgpSections, CgpKnowledge, KnowledgeSections } from './collections/cgp'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Users } from './collections/shared/Users'
const dirname = path.dirname(fileURLToPath(import.meta.url))
export default buildConfig({
  onInit: installSessionWriter,
  cookiePrefix: 'cgp-admin',
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Canada Commerce Community' },
    importMap: { baseDir: path.resolve(dirname) },
    components: { beforeNavLinks: ['/admin/OfficialNav'], views: { dashboard: { Component: '/admin/ContentDashboard' } } },
  },
  editor: lexicalEditor(),
  db: postgresAdapter({ push: false, pool: { connectionString: process.env.DATABASE_URI || '' } }),
  collections: [Users, CgpDocuments, CgpSections, CgpKnowledge, KnowledgeSections, Providers],
  typescript: { outputFile: path.resolve(dirname,'payload-types.ts') },
})
