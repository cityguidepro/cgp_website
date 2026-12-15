import { ShieldCheck } from '@/components/icons';
export default function OfficialBadge() {
  return (
    <span
      role="img"
      aria-label="官方认证"
      title="官方认证"
      style={{
        display: 'inline-flex',
        verticalAlign: 'middle',
        marginInlineStart: 4,
        color: 'var(--color-primary, #347356)',
      }}
    >
      <ShieldCheck size={16} weight="fill" />
    </span>
  );
}
