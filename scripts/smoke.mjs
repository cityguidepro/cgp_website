import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:' + (process.env.PORT || '4100');
for (const path of ['/explore/', '/pal/', '/market/', '/local-service/', '/real-estate/', '/auth/', '/en/explore/', '/tc/pal/']) {
  const response = await fetch(base + path, { redirect: 'manual' });
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.match(html, /id="__NEXT_DATA__"/, path);
  if (path === '/explore/' && process.env.NEXT_PUBLIC_ENABLE_DEMO_CONTENT !== 'false') {
    assert.match(html, /connected-world/);
  }
  console.log(response.status, path);
}
const guest = await fetch(base + '/dock/publications/edit/', { redirect: 'manual' });
assert.equal(guest.status, 302);
const login = new URL(guest.headers.get('location'), base);
assert.equal(login.origin, base);
assert.match(login.pathname, /\/auth\/?$/);
assert.match(login.searchParams.get('next'), /\/dock\/publications\/edit\/?$/);
console.log('Guest redirected to login');
