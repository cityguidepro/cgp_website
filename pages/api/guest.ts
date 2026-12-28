import type { NextApiRequest, NextApiResponse } from 'next';

export const config = { api: { bodyParser: false } };
export default async function guest(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  const origin = req.headers.origin;
  const type = req.headers['content-type'] || '';
  if (
    req.method !== 'POST' ||
    !origin ||
    ![
      'https://' + req.headers.host,
      'http://localhost:' + req.headers.host?.split(':')[1],
      'http://127.0.0.1:' + req.headers.host?.split(':')[1],
    ].includes(origin) ||
    new URL(origin).host !== req.headers.host ||
    req.headers['x-cgp-guest'] !== '1' ||
    !/^(application\/json|multipart\/form-data)(;|$)/i.test(type)
  )
    return res.status(403).end();
  const key = process.env.CGP_GUEST_SECRET;
  const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
  if (
    !key ||
    key.length < 32 ||
    !base ||
    (!base.startsWith('https://') &&
      !/^http:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(base))
  )
    return res.status(503).json({ msg: '社区访客服务暂未配置' });
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 4400000)
      return res.status(413).json({ msg: '图片不能超过 4 MB' });
    chunks.push(chunk);
  }
  const cookies = (req.headers.cookie || '')
    .split(/;\s*/)
    .filter((v) => /^__Host-(cgp|sync|manage\d+)=[a-f0-9.]+$/.test(v));
  try {
    const upstream = await fetch(base + '/guest', {
      method: 'POST',
      redirect: 'error',
      cache: 'no-store',
      headers: {
        'Content-Type': type,
        Accept: 'application/json',
        Cookie: cookies.join('; '),
        'X-Guest-Key': key,
        'X-Guest-IP': String(
          process.env.VERCEL
            ? req.headers['x-vercel-forwarded-for'] || req.socket.remoteAddress
            : req.socket.remoteAddress,
        ),
      },
      body: new Uint8Array(Buffer.concat(chunks)),
    });
    const data = await upstream.json();
    if (!upstream.ok && type.startsWith('application/json') && String(JSON.parse(Buffer.concat(chunks).toString()).action).startsWith('sync_')) {
      return res.status(upstream.status).json({msg:data.message==='PROFILE_URL_REQUIRED'?'PROFILE_URL_REQUIRED':String(upstream.status)});
    }
    if (!upstream.ok)
      return res
        .status(upstream.status)
        .json({
          msg:
            upstream.status === 429
              ? '操作频繁，请稍后再试'
              : upstream.status === 403
                ? '没有权限，请检查密码、授权期限或社区开关'
                : upstream.status === 422
                  ? Object.values(data.errors || {}).flat()[0] || data.message
                  : '社区服务暂不可用',
        });
    const set = (upstream.headers as Headers & { getSetCookie(): string[] })
      .getSetCookie()
      .filter((v) => /^__Host-(cgp|sync|manage\d+)=/.test(v));
    if (set.length) res.setHeader('Set-Cookie', set);
    res.json(data);
  } catch {
    res.status(502).json({ msg: '社区连接失败' });
  }
}
