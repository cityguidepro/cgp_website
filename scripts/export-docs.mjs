import { writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:4180';
async function read(path) {
  const res = await fetch(base + '/docs/' + path, { redirect: 'error' });
  assert(res.ok, path);
  const { code, data } = await res.json();
  assert.equal(code, 0);
  return data;
}
const { sections, documents, settings } = await read('navigation');
const entries = [];
const images = new Map();
for (const item of documents) {
  const { document: d } = await read(encodeURIComponent(item.slug));
  assert.equal(d.status, 'published');
  assert.equal(d.slug, item.slug);
  assert.equal(d.update_time, item.update_time);
  assert(d.content && sections.some((s) => s.id === d.section_id));
  assert(
    !/<(script|iframe|object|embed|form|svg)\b|\son\w+\s*=|javascript:/i.test(
      d.content,
    ),
  );
  const content = d.content.replace(
    /(?:https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?)?\/img\/docs\/original\/([a-f0-9-]{36})/gi,
    (_, id) => {
      images.set(id, '/docs-media/' + id + '.png');
      return images.get(id);
    },
  );
  assert(!/localhost|127\.0\.0\.1/.test(content));
  entries.push({ ...item, section_title: d.section_title, content });
}
assert(
  entries.length && new Set(entries.map((d) => d.slug)).size === entries.length,
);
for (const [id, path] of images) {
  const r = await fetch(base + '/img/docs/original/' + id, {
    redirect: 'error',
  });
  assert(r.ok && r.headers.get('content-type')?.includes('image/png'));
  await mkdir('public/docs-media', { recursive: true });
  await writeFile('public' + path, Buffer.from(await r.arrayBuffer()));
}
const { site_title, site_description, default_language } = settings;
await mkdir('data', { recursive: true });
await writeFile(
  'data/published-docs.json',
  JSON.stringify(
    {
      settings: { site_title, site_description, default_language },
      sections: sections.map(({ id, parent_id, title, slug, sort_order }) => ({
        id,
        parent_id,
        title,
        slug,
        sort_order,
      })),
      documents: entries,
    },
    null,
    2,
  ) + '\n',
);
console.log({
  sections: sections.length,
  documents: entries.length,
  images: images.size,
});
