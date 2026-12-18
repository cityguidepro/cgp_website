import type { IncomingMessage } from 'node:http';
import { categories, providers, type Provider } from '@/components/DirectoryPage/demo';
import { directoryHub } from './provider-receipts';
import { DEMO_CONTENT_ENABLED } from './environment';
import { combineProviders, localPreview } from './directory-preview';

function slugBase(p: Provider) {
  const slug = p.name.normalize('NFKD').toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\u3400-\u9fff]+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || 'provider-' + (p.id ?? new URL(p.website!).hostname.replace(/\./g, '-'));
}

function withSlugs(records: Provider[]) {
  const used = new Set<string>();
  const slugs = new Map<Provider, string>();
  // Published entries take precedence over local examples. Resolve duplicates by ID.
  const sorted = records.slice().sort((a, b) =>
    Number(!!a.preview) - Number(!!b.preview) || (a.id ?? 0) - (b.id ?? 0));
  for (const p of sorted) {
    const base = slugBase(p);
    let slug = base;
    let suffix = Math.abs(p.id || 2);
    while (used.has(slug)) slug = base + '-' + suffix++;
    used.add(slug);
    slugs.set(p, slug);
  }
  return records.map(p => {
    const slug = slugs.get(p)!;
    const profilesByCategory = Object.fromEntries(
      Object.entries(p.profilesByCategory || {}).map(([key, profile]) =>
        [key, { ...profile, slug }]),
    );
    return { ...p, slug, profilesByCategory };
  });
}

export async function directoryData(req: IncomingMessage) {
  const hub = directoryHub;
  if (!hub && DEMO_CONTENT_ENABLED) {
    const data = providers.map((provider) => ({
      ...provider,
      subcategories: provider.subcategories ?? provider.services.slice(0, 2),
    }));
    const catalog = Object.fromEntries(
      categories.map((category) => [
        category,
        Array.from(
          new Set(
            data
              .filter((provider) => provider.category === category)
              .flatMap((provider) => provider.subcategories),
          ),
        ),
      ]),
    );
    return { catalog, data: withSlugs(data), unavailable: false, previewOnly: true };
  }
  const [preview, response] = await Promise.all([
    localPreview(req),
    hub ? fetch(new URL('/api/cgp-providers/published', hub), {
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    }).catch(() => null) : null,
  ]);
  try {
    if (!response?.ok) throw new Error('Directory unavailable');
    const { providers, catalog } = await response.json();
    if (
      !Array.isArray(providers) ||
      !providers.every(
        (p: Provider) =>
          p?.name &&
          categories.includes(p.category) &&
          Array.isArray(p.languages) &&
          Array.isArray(p.services) &&
          /^https:\/\//i.test(p.website || ''),
      )
    )
      throw new Error('Invalid directory');
    const live = providers.filter((p: Provider) => !p.pending && !p.preview);
    return {
      catalog: catalog || {},
      data: withSlugs(combineProviders([], live, preview)),
      unavailable: false,
      previewOnly: false,
    };
  } catch {
    return { catalog: {}, data: withSlugs(preview), unavailable: true, previewOnly: true };
  }
}
