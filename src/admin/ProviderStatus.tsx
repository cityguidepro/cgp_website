export default function ProviderStatus({ cellData }: { cellData?: string }) {
  const live = cellData === 'published'
  return (
    <span
      style={{
        whiteSpace: 'nowrap',
        fontWeight: 600,
        padding: '4px 10px',
        borderRadius: 20,
        color: live ? '#126346' : '#834500',
        background: live ? '#ddf5ea' : '#fff1d6',
      }}
    >
      {live ? '已上线' : '待审核'}
    </span>
  )
}
