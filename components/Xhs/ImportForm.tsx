import { useState } from 'react';
import { FormField } from '../../shared/cgp/Admin';
import { Button } from '../../shared/cgp/Button';
import {
  CgpChoice,
  CgpInput,
  CgpNativeSelect,
} from '../../shared/cgp/controls';

export function parseProfile(raw: string) {
  const value = raw.trim();
  if (/^[a-zA-Z0-9_-]{2,64}$/.test(value)) return value;
  const links = value.match(/https?:\/\/[^\s，。！？、<>]+/gi);
  if (links?.length !== 1) return '';
  try {
    const u = new URL(links[0]);
    if (u.protocol !== 'https:' || u.username || u.password || u.port)
      return '';
    const profile =
      ['www.xiaohongshu.com', 'xiaohongshu.com', 'www.rednote.com'].includes(
        u.hostname,
      ) && /^\/user\/profile\/[a-f0-9]{24}\/?$/.test(u.pathname);
    return profile ? u.origin + u.pathname : '';
  } catch {
    return '';
  }
}

export function scopeLabel(text: Record<string, string>, value: number) {
  return Number(value) ? value + text.scopeUnit : text.scopeAll;
}
export function ScopeSelect({
  text,
  value,
  change,
}: {
  text: Record<string, string>;
  value: number;
  change: (n: number) => void;
}) {
  return (
    <FormField label={text.scope} help={text.scopeHelp}>
      {(props) => (
        <CgpNativeSelect
          {...props}
          value={value}
          onChange={(e) => change(Number(e.target.value))}
        >
          {[10, 20, 50, 0].map((n) => (
            <option key={n} value={n}>
              {scopeLabel(text, n)}
            </option>
          ))}
        </CgpNativeSelect>
      )}
    </FormField>
  );
}

export function ImportForm({
  text,
  onImport,
  initial,
  unavailable = false,
}: {
  initial?: {source:string; limit:number};
  unavailable?: boolean;
  text: Record<string, string>;
  onImport: (source: string, postLimit: number) => Promise<void>;
}) {
  const [limit, setLimit] = useState(initial?.limit ?? 10);
  const [value, setValue] = useState(initial?.source ?? '');
  const [accepted, accept] = useState(false);
  const [busy, setBusy] = useState(false);
  const valid = !!parseProfile(value);
  const disabled = !valid || !accepted || busy || unavailable;
  return (
    <form
      style={{ display: 'grid', gap: 20 }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled) {
          setBusy(true);
          void onImport(parseProfile(value), limit).finally(() =>
            setBusy(false),
          );
        }
      }}
    >
      <FormField
        label={text.input}
        help={text.help}
        error={value.trim() && !valid ? text.invalid : undefined}
      >
        {(props) => (
          <CgpInput
            {...props}
            autoComplete="off"
            maxLength={2048}
            placeholder={text.placeholder}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        )}
      </FormField>
      <ScopeSelect text={text} value={limit} change={setLimit} />
      <CgpChoice
        type="checkbox"
        checked={accepted}
        onChange={(e) => accept(e.target.checked)}
        label={text.consent}
      />
      <Button size="lg" type="submit" disabled={disabled}>
        {text.start}
      </Button>
    </form>
  );
}
