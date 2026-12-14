'use client'
import { useForm, useFormFields } from '@payloadcms/ui'
import { catalog, categoryLabel } from '../collections/directory/catalog'
import { useState } from 'react'

const labels = {
  address: '候选营业地址',
  category: '主分类',
  services: '服务项目',
  coverage: '服务覆盖范围',
  languages: '沟通语言',
}
type Suggestions = Partial<Record<keyof typeof labels, string>>
export default function RefreshProvider({ readOnly }: { readOnly?: boolean }) {
  const website = useFormFields(([fields]) =>
    String(fields.website?.value || '')
  )
  const category = useFormFields(([fields]) =>
    String(fields.category?.value || '')
  )
  const services = useFormFields(([fields]) =>
    String(fields.services?.value || '')
  )
    .split(/[,，、;；\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
  const saved = useFormFields(([fields]) => fields.evidence?.value)
  const name = useFormFields(([fields]) => String(fields.name?.value || ''))
  const [failed, setFailed] = useState('')
  const { dispatchFields, setModified } = useForm()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [result, setResult] = useState<{
    website: string
    values: Suggestions
    evidence: unknown
  }>()
  const values = result?.website === website ? result.values : undefined
  async function refresh() {
    setResult(undefined)
    setMessage('')
    setBusy(true)
    try {
      const res = await fetch('/api/cgp-providers/import-site', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-directory-import': '1',
        },
        body: JSON.stringify({ url: website, preview: true }),
      })
      const data = await res.json()
      if (!res.ok || !data.values) {
        setMessage(data.error || '读取失败，请稍后重试')
        return
      }
      setResult({ website, values: data.values, evidence: data.evidence })
    } catch {
      setMessage('读取失败，请检查网络')
    } finally {
      setBusy(false)
    }
  }
  function apply() {
    if (!values) return
    for (const path of Object.keys(labels) as (keyof typeof labels)[]) {
      if (values[path])
        dispatchFields({ type: 'UPDATE', path, value: values[path] })
    }
    if (values.address)
      dispatchFields({ type: 'UPDATE', path: 'showAddress', value: false })
    dispatchFields({
      type: 'UPDATE',
      path: 'evidence',
      value: {
        ...(result?.evidence as object),
        ...(source ? { importSource: source } : {}),
      },
    })
    dispatchFields({ type: 'UPDATE', path: 'reviewed', value: false })
    setModified(true)
    setResult(undefined)
    setMessage('已填入表单，请核对并保存草稿。')
  }
  const source = (saved as { importSource?: string } | null)?.importSource
  const avatar = (
    (values ? result?.evidence : saved) as { avatar?: string } | undefined
  )?.avatar
  const icon = (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
      }}
    >
      <span
        style={{
          width: 48,
          height: 48,
          display: 'grid',
          placeItems: 'center',
          borderRadius: '50%',
          overflow: 'hidden',
          background: 'var(--theme-elevation-100)',
        }}
      >
        {avatar?.startsWith('https://') && avatar !== failed ? (
          <img
            src={avatar}
            width={48}
            height={48}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setFailed(avatar)}
          />
        ) : (
          name[0] || '—'
        )}
      </span>
      {values ? '官网头像预览' : '服务商头像'}
    </div>
  )
  if (readOnly) return icon
  return (
    <section style={{ marginBlock: '12px 24px' }}>
      {icon}
      {source === '商家自主提交' && (
        <p>来源 · 商家自主提交，请核实业务和公开授权。</p>
      )}
      {(saved as { incomplete?: boolean } | null)?.incomplete && (
        <p role="status">
          待补采 · 上次未能读取官网，目前仅有清单资料，请重新采集或手动核实。
        </p>
      )}
      <button
        className="btn btn--style-secondary btn--size-small"
        type="button"
        disabled={busy || !website}
        onClick={refresh}
      >
        {busy ? '采集中…' : '重新采集官网'}
      </button>
      <div role="status">{message}</div>
      {values && (
        <div>
          {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
            <p key={k}>
              {labels[k]} ·{' '}
              {values[k]
                ? k === 'category'
                  ? categoryLabel(values[k]!)
                  : values[k]
                : '未识别，保留原值'}
            </p>
          ))}
          <p>仅替换以上识别到的字段及采集依据。联系方式和公开授权保持不变。</p>
          <button
            type="button"
            className="btn btn--style-primary btn--size-small"
            onClick={apply}
            disabled={!Object.values(values).some(Boolean)}
          >
            应用采集建议
          </button>
        </div>
      )}
      {category && (
        <div style={{ marginTop: 16 }}>
          <p>{categoryLabel(category)} · 二级分类（多选，写入服务项目）</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {catalog[categoryLabel(category)]?.map((tag) => {
              const active = services.includes(tag)
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  style={{
                    cursor: 'pointer',
                    borderRadius: 24,
                    padding: '6px 12px',
                    border: '1px solid var(--theme-elevation-200)',
                    background: active
                      ? 'var(--theme-text)'
                      : 'var(--theme-bg)',
                    color: active ? 'var(--theme-bg)' : 'var(--theme-text)',
                  }}
                  onClick={() => {
                    dispatchFields({
                      type: 'UPDATE',
                      path: 'services',
                      value: (active
                        ? services.filter((s) => s !== tag)
                        : [...services, tag]
                      ).join('、'),
                    })
                    setModified(true)
                  }}
                >
                  {tag}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
