import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const { documents, sections } = JSON.parse(
  await readFile('data/published-docs.json', 'utf8'),
);
const online = process.argv.includes('--online');
const routes = [['', documents[0]], ...documents.map((d) => [d.slug, d])];
async function check([slug, doc]) {
  const path = '/docs/' + (slug ? encodeURIComponent(slug) + '/' : '');
  let html;
  if (online) {
    const response = await fetch('https://cgp-website-opal.vercel.app' + path);
    assert.equal(response.status, 200, path);
    html = await response.text();
  } else {
    html = await readFile(
      '.next-release/server/pages/cn/docs' + (slug ? '/' + slug : '') + '.html',
      'utf8',
    );
  }
  const json = html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s);
  assert(json, path);
  const props = JSON.parse(json[1]).props.pageProps;
  assert.deepEqual(props.initialSections, sections);
  assert.equal(props.navigation.length, documents.length);
  assert.equal(props.initialDocument?.slug, doc.slug, path);
  assert(html.includes(doc.content), path);
  assert(!html.includes('文档服务暂未连接'), path);
}
for (let i = 0; i < routes.length; i += 4)
  await Promise.all(routes.slice(i, i + 4).map(check));
console.log(
  online ? 'production' : 'local',
  routes.length,
  'routes passed,',
  sections.length,
  'sections',
);
