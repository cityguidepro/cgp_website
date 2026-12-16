import assert from 'node:assert/strict';
import {
  matchesBusiness,
  orderedResults,
} from '../components/DirectoryPage/business';
import { providers } from '../components/DirectoryPage/demo';
const p = {
  ...providers[0],
  attributes: { cargo: '普货、带电', platforms: 'Amazon、Shopify' },
  shippingRoutes: [
    { origin: '中国', destination: '加拿大', mode: '海运' },
    { origin: '加拿大', destination: '美国', mode: '陆运' },
  ],
};
assert.ok(
  matchesBusiness(p, {
    origin: '中国',
    destination: '加拿大',
    mode: '海运',
    cargo: '带电',
  }),
);
assert.ok(!matchesBusiness(p, { origin: '中国', destination: '美国' }));
assert.ok(!matchesBusiness(p, { origin: '中国', mode: '陆运' }));
assert.ok(matchesBusiness(p, { platforms: 'Shopify' }));
assert.ok(!matchesBusiness(p, { platforms: 'eBay' }));
assert.ok(!matchesBusiness(providers[1], { origin: '中国' }));
assert.equal(
  orderedResults([p, { ...p, pending: true }], 'name')[0].pending,
  true,
);
console.log('route tuples, multi-value filters and pending order passed');
import {
  matchesDirectoryFilter,
  coverageOptions,
} from '../components/DirectoryPage/filters';
assert.ok(matchesDirectoryFilter(coverageOptions, '育空地区', ['全国']));
assert.ok(!matchesDirectoryFilter(coverageOptions, '育空地区', ['安大略省']));
