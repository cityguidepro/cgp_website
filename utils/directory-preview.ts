import { readFile } from 'node:fs/promises';
import type { IncomingMessage } from 'node:http';
import type { Provider } from '@/components/DirectoryPage/demo';

function domain(website?: string) {
  try {
    return new URL(website || '').hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

// This is the curated local batch snapshot, never the live draft collection.
export async function localPreview(req: IncomingMessage): Promise<Provider[]> {
  const path = process.env.CGP_LOCAL_DIRECTORY_REVIEW;
  if (
    process.env.NODE_ENV !== 'development' ||
    process.env.VERCEL ||
    !path ||
    !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(
      req.socket.remoteAddress || '',
    ) ||
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host || '')
  )
    return [];
  try {
    const { data }: { data: Provider[] } = JSON.parse(
      await readFile(path, 'utf8'),
    );
    const legacy: Record<string, string> = {
      海运: '国际海运',
      空运: '国际空运',
      铁路运输: '国际铁路运输',
      快递: '国际快递',
      清关: '报关与清关',
      货代: '国际货运代理',
    };
    return data.map(
      (
        {
          name,
          website,
          avatar,
          category,
          coverage,
          languages,
          services,
          intro,
          subcategories,
          incomplete,
        },
        i,
      ) => ({
        id: -(i + 1),
        preview: true,
        name,
        website,
        ...(avatar ? { avatar } : {}),
        category,
        coverage,
        languages,
        services,
        intro,
        subcategories:
          category === '国际物流'
            ? (subcategories || []).map((k) => legacy[k] || k)
            : category === '仓库' || category === '本地配送'
              ? (subcategories || []).filter(
                  (k) =>
                    ![
                      '一件代发',
                      'FBA 转运',
                      '换标',
                      '退货检测',
                      '上门取件',
                    ].includes(k),
                )
              : subcategories || [],
        incomplete,
      }),
    );
  } catch {
    console.warn('Local directory preview unavailable');
    return [];
  }
}

export function combineProviders(
  pending: Provider[],
  published: Provider[],
  preview: Provider[],
) {
  const live = new Set(published.map((p) => p.id));
  const domains = new Set(published.map((p) => domain(p.website)));
  const unique = (p: Provider) => {
    const key = domain(p.website);
    if (!key || domains.has(key)) return false;
    domains.add(key);
    return true;
  };
  return [
    ...pending.filter((p) => !live.has(p.id) && unique(p)),
    ...published,
    ...preview.filter(unique),
  ];
}
