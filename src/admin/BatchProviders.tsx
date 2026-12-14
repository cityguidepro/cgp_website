'use client'
import { useState, useRef } from 'react'
import { parseBatch, type Seed } from '../collections/directory/batch'
type Result = { status: string; id?: number; detail?: string }
export default function BatchProviders() {
  const [raw, setRaw] = useState('')
  const [results, setResults] = useState<Record<number, Result>>({})
  const [busy, setBusy] = useState(false)
  const stop = useRef(false)
  let rows: Seed[] = [],
    error = ''
  try {
    rows = parseBatch(raw)
  } catch (e) {
    error = (e as Error).message
  }
  function reset(value: string) {
    setRaw(value)
    setResults({})
  }
  const completed = Object.values(results)
  const pending = rows
    .map((_, i) => i)
    .filter((i) => !results[i] || results[i].status === '失败')
  async function run() {
    if (busy || !pending.length) return
    stop.current = false
    setBusy(true)
    const work = async () => {
      while (!stop.current) {
        const i = pending.shift()
        if (i === undefined) break
        const update = (r: Result) =>
          setResults((prev) => ({ ...prev, [i]: r }))
        update({ status: '采集中' })
        try {
          const res = await fetch('/api/cgp-providers/import-site', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-directory-import': '1',
            },
            body: JSON.stringify({ ...rows[i], batch: true }),
            signal: AbortSignal.timeout(45000),
          })
          const d = await res.json()
          if (!res.ok || !d.id) {
            update({
              status: '失败',
              detail: d.error || '请检查登录或稍后重试',
            })
            if ([401, 403].includes(res.status)) stop.current = true
            continue
          }
          update({
            status: d.existing ? '已跳过' : d.incomplete ? '待补采' : '已采集',
            id: d.id,
            detail: d.existing
              ? '同域名或同名，未覆盖'
              : d.incomplete
                ? '仅保存清单资料'
                : d.skipped
                  ? '部分页面未读取'
                  : '',
          })
        } catch {
          update({ status: '失败', detail: '请求异常，可重试' })
        }
      }
    }
    // Serialize equal names and domains within a batch.
    const keys = rows.flatMap((r) =>
      [
        new URL(
          /^https?:\/\//i.test(r.url) ? r.url : 'https://' + r.url
        ).hostname.replace(/^www\./, ''),
        r.name.toLowerCase(),
      ].filter(Boolean)
    )
    const count = new Set(keys).size === keys.length ? 3 : 1
    try {
      await Promise.all(Array.from({ length: count }, work))
    } finally {
      setBusy(false)
    }
  }
  return (
    <details style={{ marginTop: 14 }}>
      <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
        批量导入服务商 · CSV / 网址清单
      </summary>
      <p>
        使用 UTF-8
        CSV，表头为「名称,官网,建议主分类,候选服务」，或每行粘贴一个网址。每批最多
        100
        家。已有同域名或同名记录将跳过。清单分类和服务优先。读取失败时保留具名草稿，等待补采。
      </p>
      <input
        type="file"
        aria-label="选择服务商清单"
        accept=".csv,.txt,.tsv"
        disabled={busy}
        onChange={async (e) => {
          const f = e.target.files?.[0]
          if (f) reset(await f.text())
        }}
      />
      <textarea
        aria-label="批量官网清单"
        style={{
          width: '100%',
          padding: 10,
          marginBlock: 10,
          background: 'var(--theme-bg)',
          color: 'inherit',
        }}
        rows={4}
        value={raw}
        disabled={busy}
        onChange={(e) => reset(e.target.value)}
      />
      {error && <p role="alert">{error}</p>}
      <button
        type="button"
        className="btn btn--style-primary btn--size-small"
        disabled={busy || !pending.length}
        onClick={run}
      >
        {completed.length ? '继续 / 重试未完成项' : '开始采集并保存草稿'}
      </button>
      {busy && (
        <button
          type="button"
          onClick={() => {
            stop.current = true
          }}
        >
          停止后续任务
        </button>
      )}
      <p role="status">
        共 {rows.length} 家 ·{' '}
        {['已采集', '待补采', '已跳过', '失败']
          .map((s) => s + ' ' + completed.filter((r) => r.status === s).length)
          .join(' · ')}{' '}
        {busy
          ? '处理中，请保持页面打开'
          : completed.length
            ? '已停止处理，可刷新列表核对草稿'
            : ''}
      </p>
      <div style={{ maxHeight: 320, overflow: 'auto' }}>
        {rows.map((r, i) => {
          const v = results[i]
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                gap: 12,
                paddingBlock: 6,
                borderBottom: '1px solid var(--theme-elevation-100)',
              }}
            >
              <span style={{ flex: 1, overflowWrap: 'anywhere' }}>
                {i + 1}. {r.name || r.url}
              </span>
              <span>
                {v?.status || '待处理'} {v?.detail}
              </span>
              {v?.id && (
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={'/admin/collections/cgp-providers/' + v.id}
                >
                  档案 #{v.id}
                </a>
              )}
            </div>
          )
        })}
      </div>
    </details>
  )
}
