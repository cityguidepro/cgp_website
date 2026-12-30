import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import Card from '@/components/Card';
import { CgpButton, CgpChoice, CgpInput, CgpSelect, CgpTextarea } from '@/shared/cgp/controls';
import { convert, money, numeric, quantity, relabel, shipment, storage, type Values } from './calculations';
import { type ToolSlug } from './catalog';
import { exportResult, type ExportFormat } from './export-result';
import styles from './index.module.scss';

type FieldKind = Parameters<typeof numeric>[1] | 'text';
type Result = [string, string];
const formatOptions = [
  { value: 'pdf', label: 'PDF' },
  { value: 'txt', label: 'TXT' },
  { value: 'csv', label: 'CSV' },
  { value: 'md', label: 'Markdown' },
];
const boxFields = ['length', 'width', 'height', 'weight', 'boxes'] as const;
const quoteFields = ['city', 'date', 'units', 'boxes', 'cartonDetails', 'services', 'destination'] as const;
const checklist = [['appointment', 'inventory', 'cartonSpecs'], ['sample', 'exceptions', 'fees'], ['dispatch', 'evidence']] as const;
const example: Partial<Record<ToolSlug, Values>> = {
  'fba-relabel': { units: '1200', boxes: '10', unitRate: '0.50', boxRate: '3', inbound: '20', outbound: '20' },
  'storage-cost': { stockUnit: 'm3', stock: '0.6', days: '15', free: '5', dailyRate: '2' },
  'unit-converter': { unit: 'in', value: '10' },
  'volumetric-weight': { divisor: '5000', method: 'carton' },
};
const exampleBox = { length: '50', width: '40', height: '30', weight: '8', boxes: '10' };
let nextBoxId = 1;
type Box = { id: number; values: Values };
let transfer: { target: ToolSlug; values: Values; source: string } | undefined;

function Field({ label, value = '', kind = 'text', onChange }: {
  label: string;
  value?: string;
  kind?: FieldKind;
  onChange: (value: string) => void;
}) {
  const { t } = useTranslation('tool-controls');
  const errorId = useId();
  const invalid = kind !== 'text' && value.trim() !== '' && numeric(value, kind) === null;
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <CgpInput value={value} inputMode={kind === 'text' ? 'text' : kind === 'count' || kind === 'days' ? 'numeric' : 'decimal'}
        onChange={(event) => onChange(event.currentTarget.value)} aria-invalid={invalid || undefined} aria-describedby={invalid ? errorId : undefined}
        maxLength={kind === 'text' ? 160 : 24} />
      {invalid && <small id={errorId} className={styles.error}>{t(kind === 'money' ? 'invalidMoney' : 'invalid')}</small>}
    </label>
  );
}

export default function ToolWorkspace({ slug }: { slug: ToolSlug }) {
  const router = useRouter();
  const { t } = useTranslation(['tool-controls', 'tool-export']);
  const ui = (key: string) => t(key);
  const [values, setValues] = useState<Values>({});
  const [boxes, setBoxes] = useState<Box[]>([{ id: 0, values: {} }]);
  const [checked, setChecked] = useState<string[]>([]);
  const [draft, setDraft] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const [source, setSource] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  const [copyFallback, setCopyFallback] = useState('');
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState<'reset' | 'example' | null>(null);

  useEffect(() => {
    if (transfer?.target !== slug) return;
    setValues(transfer.values);
    setSource(transfer.source);
    transfer = undefined;
  }, [slug]);

  const change = (key: string, value: string) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setCopyMessage('');
    setDemo(false);
  };
  const field = (key: string, kind?: FieldKind, suffix?: string) => (
    <Field key={key} label={ui(key) + (suffix ? ' · ' + suffix : '')} kind={kind} value={values[key]} onChange={(value) => change(key, value)} />
  );
  const select = (key: string, options: string[], value = values[key] ?? '', onChange = (value: string) => change(key, value)) => (
    <div className={styles.field}>
      <span>{ui(key)}</span>
      <CgpSelect label={ui(key)} value={value} onChange={onChange} placeholder={ui('choose')}
        options={options.map((option) => ({ value: option, label: ui(option) }))} />
    </div>
  );
  const filled = Object.values(values).some(Boolean) || boxes.some((box) => Object.values(box.values).some(Boolean)) ||
    checked.length > 0 || draft !== null;

  function apply(action: 'reset' | 'example') {
    setValues(action === 'example' ? example[slug] ?? {} : {});
    setBoxes([{ id: 0, values: action === 'example' && slug === 'volumetric-weight' ? exampleBox : {} }]);
    setChecked([]);
    setDraft(null);
    setSource('');
    setCopyMessage('');
    setDemo(action === 'example');
    setPending(null);
  }
  function request(action: 'reset' | 'example') {
    if (filled) setPending(action);
    else apply(action);
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage(ui('copied'));
      setCopyFallback('');
    } catch {
      setCopyMessage(ui('copyFailed'));
      setCopyFallback(text);
    }
  }

  let controls: ReactNode;
  let results: Result[] = [];
  let note = '';
  let action: ReactNode;
  let output: string | undefined;
  let editable = false;
  const add = (key: string, value: string) => results.push([ui(key), value]);

  if (slug === 'fba-relabel') {
    controls = <div className={styles.parameterGrid}>
      {field('units', 'count')}{field('boxes', 'count')}
      {field('unitRate', 'money', ui('cadPerUnit'))}{field('boxRate', 'money', ui('cadPerBox'))}
      {field('inbound', 'money', 'CAD')}{field('outbound', 'money', 'CAD')}
      {field('extraName')}{field('extraFee', 'money', 'CAD')}
    </div>;
    const { fees, total, perUnit, complete } = relabel(values);
    if (total) add(complete ? 'total' : 'knownTotal', money(total) + ' CAD');
    if (perUnit) add('perUnit', money(perUnit) + ' CAD');
    if (total) {
      const labels = [ui('relabelFee'), ui('boxFee'), ui('inbound'), ui('outbound'), values.extraName?.trim() || ui('extraFee')];
      fees.forEach((fee, index) => results.push([labels[index], fee ? money(fee) + ' CAD' : ui('unknown')]));
    }
    note = ui('relabelExcluded');
    action = <CgpButton variant="secondary" onClick={() => {
      transfer = { target: 'warehouse-inquiry', values: { units: values.units ?? '', boxes: values.boxes ?? '' }, source: ui('fromRelabel') };
      void router.push('/tools/warehouse-inquiry');
    }}>{ui('openInquiry')}</CgpButton>;
  } else if (slug === 'storage-cost') {
    const unit = values.stockUnit || 'm3';
    controls = <>
      {select('stockUnit', ['m3', 'pallet'], unit, (value) => {
        setValues((previous) => ({ ...previous, stockUnit: value, stock: '', dailyRate: '' }));
        setCopyMessage('');
        setDemo(false);
      })}
      {field('stock', unit === 'pallet' ? 'count' : 'positive', ui(unit))}
      {field('days', 'days')}{field('free', 'days')}
      {field('dailyRate', 'money', ui(unit === 'pallet' ? 'cadPerPalletDay' : 'cadPerM3Day'))}
    </>;
    const { total, billable } = storage(values);
    if (total) add('storageTotal', money(total) + ' CAD');
    if (billable) add('billable', quantity(billable));
    note = ui('storageExcluded');
  } else if (slug === 'volumetric-weight') {
    const result = shipment(boxes.map((box) => box.values), numeric(values.divisor, 'positive'), values.method);
    controls = <>
      {boxes.map((box, index) => {
        const update = (key: string, value: string) => {
          setBoxes((previous) => previous.map((item) => item.id === box.id ? { ...item, values: { ...item.values, [key]: value } } : item));
          setCopyMessage('');
          setDemo(false);
        };
        return <fieldset className={styles.box} key={box.id}>
          <legend>{t('boxType', { count: index + 1 })}</legend>
          {select('dimensionUnit', ['cm', 'in'], box.values.dimensionUnit || 'cm', (value) => update('dimensionUnit', value))}
          {select('weightUnit', ['kg', 'lb'], box.values.weightUnit || 'kg', (value) => update('weightUnit', value))}
          {boxFields.map((key) => (
            <Field key={key} label={ui(key) + (key === 'boxes' ? '' : ' · ' + ui(key === 'weight' ? box.values.weightUnit || 'kg' : box.values.dimensionUnit || 'cm'))}
              kind={key === 'boxes' ? 'count' : 'positive'} value={box.values[key]} onChange={(value) => update(key, value)} />
          ))}
          {boxes.length > 1 && <CgpButton variant="plain" onClick={() => {
            setBoxes((previous) => previous.filter((item) => item.id !== box.id));
            setCopyMessage('');
            setDemo(false);
          }}>{ui('removeBox')}</CgpButton>}
        </fieldset>;
      })}
      <CgpButton variant="secondary" disabled={boxes.length >= 20} onClick={() => {
        const id = nextBoxId++;
        setBoxes((previous) => [...previous, { id, values: {} }]);
        setCopyMessage('');
        setDemo(false);
      }}>{ui('addBox')}</CgpButton>
      {field('divisor', 'positive', 'cm³/kg')}
      {select('method', ['carton', 'shipment'])}
    </>;
    if (result) {
      add('volume', quantity(result.volume) + ' m³');
      add('actualWeight', quantity(result.weight) + ' kg');
      if (result.volumetric) add('dimWeight', quantity(result.volumetric) + ' kg');
      if (result.chargeable) add('chargeable', quantity(result.chargeable) + ' kg');
      if (result.volume.gt(0)) action = <CgpButton variant="secondary" onClick={() => {
        transfer = { target: 'storage-cost', values: { stockUnit: 'm3', stock: result.volume.toFixed(8) }, source: ui('fromVolume') };
        void router.push('/tools/storage-cost');
      }}>{ui('openStorage')}</CgpButton>;
    }
    note = ui('volumeRules');
  } else if (slug === 'unit-converter') {
    const unit = values.unit || 'cm';
    controls = <>{select('unit', ['cm', 'in', 'kg', 'lb'], unit)}{field('value', 'decimal', ui(unit))}</>;
    const value = numeric(values.value);
    if (value) {
      const converted = convert(value, unit);
      add('original', quantity(value) + ' ' + ui(unit));
      add('converted', quantity(converted.value) + ' ' + ui(converted.unit));
    }
  } else if (slug === 'warehouse-inquiry') {
    controls = <>{quoteFields.map((key) => field(key, key === 'units' || key === 'boxes' ? 'count' : 'text'))}</>;
    const inquiryInputs = Object.fromEntries(quoteFields.map((key) => {
      const invalidCount = (key === 'units' || key === 'boxes') && !numeric(values[key], 'count');
      return [key, invalidCount ? '___' : values[key]?.trim() || '___'];
    }));
    output = draft ?? t('inquiryText', inquiryInputs);
    editable = true;
    note = ui('inquiryNote');
  } else {
    controls = <>
      <p>{ui('sessionNote')}</p>
      {checklist.map((group, index) => (
        <fieldset key={group[0]} className={styles.box}>
          <legend>{ui(['beforeArrival', 'beforeWork', 'beforeDispatch'][index])}</legend>
          {group.map((item) => <CgpChoice type="checkbox" key={item} label={ui(item)} checked={checked.includes(item)}
            onChange={(event) => {
              const enabled = event.currentTarget.checked;
              setChecked((previous) => enabled ? [...previous, item] : previous.filter((value) => value !== item));
              setCopyMessage('');
            }} />)}
        </fieldset>
      ))}
    </>;
    add('progress', checked.length + ' / ' + checklist.flat().length);
    output = checklist.flat().filter((item) => !checked.includes(item)).map((item) => '• ' + ui(item)).join('\n') || ui('allDone');
  }

  useEffect(() => {
    const field = outputRef.current?.querySelector('textarea');
    if (!field) return;
    let lastWidth = 0;
    const fit = () => {
      field.style.height = 'auto';
      field.style.height = Math.ceil(field.scrollHeight + field.offsetHeight - field.clientHeight) + 'px';
    };
    fit();
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === lastWidth) return;
      lastWidth = entry.contentRect.width;
      fit();
    });
    observer.observe(field);
    return () => observer.disconnect();
  }, [output]);

  async function downloadResult() {
    setExportError(false);
    setExporting(true);
    try {
      await exportResult(format, {
        slug,
        title: t(`items.${slug}.title`, { ns: 'tools' }),
        demo: demo ? ui('demo') : undefined,
        rows: results,
        output,
        note,
      });
    } catch {
      setExportError(true);
    } finally {
      setExporting(false);
    }
  }

  const text = output ?? (results.length ? [demo ? ui('demo') : '', ...results.map(([label, value]) => label + ' · ' + value), note].filter(Boolean).join('\n') : '');
  return (
    <div className={styles.grid}>
      <Card className={styles.workspace}>
        <h2>{ui(slug === 'trial-checklist' ? 'checklist' : 'parameters')}</h2>
        {source && <p>{source}</p>}
        {controls}
        <div className={styles.actions}>
          {example[slug] && <CgpButton variant="secondary" onClick={() => request('example')}>{ui('example')}</CgpButton>}
          <CgpButton variant="plain" onClick={() => request('reset')}>{ui('reset')}</CgpButton>
        </div>
        <div className={styles.actions}>
          <CgpButton variant="primary" onClick={() => {
            const heading = document.getElementById('tool-result');
            heading?.focus({ preventScroll: true });
            heading?.scrollIntoView({ block: 'start' });
          }}>{ui('viewResult')}</CgpButton>
        </div>
        {pending && <div className={styles.confirm}>
          <p>{ui(pending === 'reset' ? 'confirmReset' : 'confirmExample')}</p>
          <div className={styles.actions}>
            <CgpButton variant="secondary" onClick={() => apply(pending)}>{ui('confirm')}</CgpButton>
            <CgpButton variant="plain" onClick={() => setPending(null)}>{ui('cancel')}</CgpButton>
          </div>
        </div>}
      </Card>
      <div className={styles.resultColumn}>
        <Card className={`${styles.workspace} ${styles.receipt}`}>
          <header className={styles.resultHeader}>
            <h2 id="tool-result" className={styles.resultHeading} tabIndex={-1}>{ui('result')}</h2>
            {demo && <p>{ui('demo')}</p>}
          </header>
          {results.length > 0 && <dl className={styles.results} aria-live="polite">
            {results.map(([label, value], index) => <div key={index}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>}
          {note && <p>{note}</p>}
          {editable && draft !== null && <CgpButton variant="secondary" onClick={() => { setDraft(null); setCopyMessage(''); }}>{ui('regenerate')}</CgpButton>}
          {output !== undefined && <div ref={outputRef}>
            <CgpTextarea className={styles.output} rows={7} aria-label={ui('result')} value={output} readOnly={!editable}
              onChange={editable ? (event) => { setDraft(event.currentTarget.value); setCopyMessage(''); } : undefined} />
          </div>}
          {!text && <p>{ui('empty')}</p>}
          {text && <div className={styles.actions}>
            <CgpButton variant="secondary" onClick={() => void copy(text)}>{ui('copy')}</CgpButton>
          </div>}
          {text && (
            <div className={styles.exportActions}>
              <CgpSelect label={t('tool-export:exportFormat')} value={format}
                options={formatOptions} onChange={(value) => setFormat(value as ExportFormat)} />
              <CgpButton variant="secondary" disabled={exporting} onClick={() => void downloadResult()}>
                {t(exporting ? 'tool-export:exporting' : 'tool-export:download')}
              </CgpButton>
            </div>
          )}
          {exportError && <p role="alert">{t('tool-export:exportError')}</p>}
          {copyMessage && <p role="status">{copyMessage}</p>}
          {copyMessage === ui('copyFailed') && copyFallback && copyFallback !== output &&
            <CgpTextarea aria-label={ui('copyFallback')} value={copyFallback} readOnly />}
        </Card>
        {action && <div className={styles.actions}>{action}</div>}
        <div className={styles.actions}>
          <CgpButton variant="plain" onClick={() => void copy(location.origin + location.pathname)}>{ui('share')}</CgpButton>
        </div>
      </div>
    </div>
  );
}
