export async function guest(
  action: string,
  input: Record<string, unknown> = {},
  file?: File,
) {
  let body: FormData | string;
  const headers: Record<string, string> = { 'X-CGP-Guest': '1' };
  if (file) {
    body = new FormData();
    body.append('file', file);
    body.append('action', 'upload');
  } else {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify({ ...input, action });
  }
  const response = await fetch('/api/guest/', {
    method: 'POST',
    headers,
    body,
    cache: 'no-store',
  });
  const result = await response.json();
  if (!response.ok || result.code !== 0) throw Error(result.msg || '操作失败');
  return result.data;
}
