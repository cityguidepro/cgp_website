'use client'
import { useListQuery } from '@payloadcms/ui'
import { catalog, warehouse } from '../collections/directory/catalog'
import BatchProviders from './BatchProviders'
import { useState } from 'react'
import Link from 'next/link'

export default function ImportProvider() {
  const [url, setURL] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [id, setID] = useState<number>()
  async function run() {
    if (!url.trim() || busy) return
    setBusy(true)
    setMessage('正在读取官网与联系、服务等页面…')
    setID(undefined)
    try {
      const res = await fetch('/api/cgp-providers/import-site', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-directory-import': '1',
        },
        body: JSON.stringify({ url }),
      })
      const data = await res.json()
      if (!res.ok || !data.id) {
        setMessage(data.error || '导入失败，请检查登录状态或手动新建。')
        return
      }
      setID(data.id)
      setMessage(
        data.existing
          ? '已存在相同域名，未覆盖原档案。'
          : '已保存为草稿。' +
              (data.skipped ? '部分页面未读取，请补充。' : '') +
              '请打开档案核对并发布。'
      )
    } catch {
      setMessage('网络异常，请刷新列表确认是否已保存。')
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <section
        style={{
          marginBlock: '1rem',
          padding: '1rem',
          border: '1px solid var(--theme-elevation-150)',
          borderRadius: 8,
        }}
      >
        <strong>从官网导入服务商</strong>
        <p>
          仅提取公开信息，不调用
          AI。分类与联系方式为候选值，默认不公开电话、邮箱或微信。
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            style={{
              flex: '1 1 260px',
              padding: 10,
              border: '1px solid var(--theme-elevation-250)',
              borderRadius: 6,
              color: 'inherit',
              background: 'var(--theme-bg)',
            }}
            aria-label="公司官网"
            placeholder="https://example.ca"
            value={url}
            disabled={busy}
            onChange={(e) => {
              setURL(e.target.value)
              setMessage('')
              setID(undefined)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                void run()
              }
            }}
          />
          <button
            type="button"
            disabled={busy || !url.trim()}
            onClick={run}
            style={{
              background: 'var(--cgp-action)',
              color: 'white',
              border: 0,
              borderRadius: 6,
              padding: '10px 18px',
              cursor: 'pointer',
              opacity: busy || !url.trim() ? 0.6 : 1,
            }}
          >
            {busy ? '读取中…' : '获取并保存草稿'}
          </button>
        </div>
        <div role="status">
          {message}{' '}
          {id && (
            <Link href={'/admin/collections/cgp-providers/' + id}>
              打开档案 →
            </Link>
          )}
        </div>
        <BatchProviders />
      </section>
      <ProviderFilters />
    </>
  )
}

function ProviderFilters() {
  const { query, refineListData } = useListQuery()
  const select = (
    field: 'category' | '_status',
    label: string,
    options: string[][]
  ) => {
    const current = query.where?.[field] as { equals?: string } | undefined
    return (
      <label>
        {label}　
        <select
          style={{
            padding: '8px 12px',
            borderRadius: 6,
            border: '1px solid var(--theme-elevation-250)',
            background: 'var(--theme-input-bg)',
            color: 'inherit',
          }}
          value={current?.equals || ''}
          onChange={(event) => {
            const where = { ...query.where }
            if (event.target.value)
              where[field] = { equals: event.target.value }
            else delete where[field]
            void refineListData({ where, page: 1 })
          }}
        >
          <option value="">全部</option>
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <div
      style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 16 }}
    >
      {select(
        'category',
        '主分类',
        Object.keys(catalog).map((c) => [c === '仓库' ? warehouse : c, c])
      )}
      {select('_status', '审核状态', [
        ['draft', '待审核'],
        ['published', '已上线'],
      ])}
    </div>
  )
}
