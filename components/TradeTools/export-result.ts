export type ExportFormat = 'pdf' | 'txt' | 'csv' | 'md';

export type ExportResult = {
  slug: string;
  title: string;
  demo?: string;
  rows: [string, string][];
  output?: string;
  note: string;
};

function csvCell(value: string) {
  const safe = /^(?:\s*[=+\-@]|[\t\r\n])/.test(value) ? "'" + value : value;
  return '"' + safe.replace(/"/g, '""') + '"';
}

function markdownText(value: string) {
  return value
    .replace(/[\\&<>`*_{}\[\]()#+\-!|~]/g, '\\$&')
    .replace(/^(\s*\d+)\.(?=\s)/gm, '$1\\.');
}

function download(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 1000);
}

export async function exportResult(format: ExportFormat, result: ExportResult) {
  const filename = result.slug + '.' + format;
  const lines = [
    result.title,
    result.demo,
    ...result.rows.map(([label, value]) => label + ' · ' + value),
    result.output,
    result.note,
  ].filter((line): line is string => Boolean(line));

  if (format === 'pdf') {
    const { saveResultPdf } = await import('./result-pdf');
    await saveResultPdf(lines, filename);
    return;
  }

  if (format === 'csv') {
    const rows = [[result.title], ...(result.demo ? [[result.demo]] : []), ...result.rows];
    if (result.output) rows.push([result.output]);
    if (result.note) rows.push([result.note]);
    const csv = rows.map((row) => [row[0], row[1] ?? ''].map(csvCell).join(',')).join('\r\n');
    download(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }), filename);
    return;
  }

  if (format === 'md') {
    const body = [
      '# ' + markdownText(result.title),
      result.demo && '**' + markdownText(result.demo) + '**',
      result.rows.map(([label, value]) => '- **' + markdownText(label) + '** · ' + markdownText(value)).join('\n'),
      result.output && markdownText(result.output),
      markdownText(result.note),
    ].filter(Boolean).join('\n\n');
    download(new Blob([body], { type: 'text/markdown;charset=utf-8' }), filename);
    return;
  }

  download(new Blob([lines.join('\n\n')], { type: 'text/plain;charset=utf-8' }), filename);
}
