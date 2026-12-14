'use client'

import { useAuth } from '@payloadcms/ui'
import Link from 'next/link'
import styles from './ContentDashboard.module.css'

const sites = [
  {
    key: 'cgp',
    name: 'Canada Commerce Community',
    collections: [{ name: '文档中心', slug: 'cgp-documents' }, { name: '目录设置', slug: 'cgp-sections' }, { name: '知识中心 Knowledge', slug: 'cgp-knowledge' }, { name: '知识目录', slug: 'knowledge-sections' }, { name: '服务商目录', slug: 'cgp-providers' }],
  },
]

export default function ContentDashboard() {
  const { user } = useAuth()
  const role = user?.role
  const visibleSites = sites.filter(({ key }) =>
    role === 'super-admin' || role === `${key}-editor` || role === `${key}-publisher`,
  )
  if (!visibleSites.length) return null

  return (
    <section className={styles.dashboard} aria-labelledby="content-hub-heading">
      <h2 id="content-hub-heading">社区管理后台</h2>
      <div className={styles.sites}>
        {visibleSites.map(({ key, name, collections }) => (
          <section className={styles.site} key={key} aria-labelledby={`site-${key}`}>
            <h3 id={`site-${key}`}>{name}</h3>
            <ul className={styles.links}>
              {collections.map(({ name: label, slug }) => (
                <li key={slug}>
                  <Link href={`/admin/collections/${slug}`}>{label}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
