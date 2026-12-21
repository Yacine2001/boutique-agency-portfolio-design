// pg-mem is a fast smoke test, not a substitute for a real PostgreSQL/Supabase test.
const { newDb } = require('pg-mem');
const { readFileSync } = require('node:fs');
const { randomBytes } = require('node:crypto');
const assert = require('node:assert/strict');
const { NextRequest } = require('next/server');
const mem = newDb();
// pg-mem does not implement Supabase RLS. Test policies against real Supabase separately.
mem.public.none(readFileSync('supabase/migrations/001_portfolio_init.sql', 'utf8').replace(/^ALTER TABLE .* ENABLE ROW LEVEL SECURITY;$/gm, ''));
const { Pool } = mem.adapters.createPg();
class TestPool extends Pool {
  async query(config, params) {
    // Named statements survive only on a single backend and are unsafe with
    // transaction poolers that do not support prepared statement tracking.
    if (typeof config === 'object') assert.equal(config.name, undefined, 'queries must not use named prepared statements');
    const array = typeof config === 'object' && config.rowMode === 'array';
    const result = await super.query(array ? { ...config, rowMode: undefined, types: undefined } : config, params);
    if (array) result.rows = result.rows.map(row => Object.values(row).map(value => value instanceof Date ? value.toISOString() : value));
    return result;
  }
}
globalThis.__arenaNextJsPostgresqlPool = new TestPool();
const portfolio = require('../src/server/portfolio.ts');
const login = require('../src/app/api/admin/login/route.ts');
const session = require('../src/app/api/admin/session/route.ts');
const projectRoute = require('../src/app/api/admin/projects/route.ts');
const projectIdRoute = require('../src/app/api/admin/projects/[id]/route.ts');
const publicRoute = require('../src/app/api/portfolio/route.ts');
const settingsRoute = require('../src/app/api/admin/settings/route.ts');
const { DEFAULT_SETTINGS } = require('../src/lib/data.ts');
const { activeFavicon } = require('../src/lib/branding.ts');
const password = randomBytes(32).toString('hex');
process.env.ADMIN_PASSWORD = password;
function request(path, method = 'GET', body, cookie, origin = 'https://example.test') {
  return new NextRequest(`https://example.test${path}`, { method, headers: { host: 'example.test', origin, ...(cookie ? { cookie } : {}), ...(body === undefined ? {} : { 'content-type': 'application/json' }) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
}
(async () => {
  const categories = await portfolio.read('categories'), projects = await portfolio.read('projects'), settings = await portfolio.read('settings');
  assert.ok(categories.length && projects.length && settings.studioName, 'starter data');
  const statKeys = Array.from({ length: 3 }, (_, index) => ['Value', 'LabelFr', 'LabelEn', 'LabelAr'].map(suffix => `stat${index + 1}${suffix}`)).flat();
  for (const key of statKeys) assert.equal(settings[key], DEFAULT_SETTINGS[key], `default ${key}`);
  assert.equal(settings.logoUrl, '');
  assert.equal(settings.faviconUrl, '');
  assert.equal(activeFavicon(), '/icon.png');
  assert.equal(activeFavicon({ logoUrl: 'https://example.test/logo.png' }), 'https://example.test/logo.png');
  assert.equal(activeFavicon({ logoUrl: 'https://example.test/logo.png', faviconUrl: 'https://example.test/favicon.png' }), 'https://example.test/favicon.png');
  assert.equal(activeFavicon({ logoUrl: 'https://example.test/logo.png', faviconUrl: '/icon.png' }), '/icon.png');
  assert.equal((await projectRoute.GET(request('/api/admin/projects'))).status, 401);
  assert.equal((await login.POST(request('/api/admin/login', 'POST', { password: 'incorrect' }))).status, 401);
  assert.equal((await login.POST(request('/api/admin/login', 'POST', { password }, undefined, 'https://evil.test'))).status, 403);
  const loginResponse = await login.POST(request('/api/admin/login', 'POST', { password }));
  assert.equal(loginResponse.status, 200);
  const cookie = loginResponse.headers.get('set-cookie').split(';')[0];
  assert.equal((await (await session.GET(request('/api/admin/session', 'GET', undefined, cookie))).json()).authenticated, true);
  assert.equal((await projectRoute.POST(request('/api/admin/projects', 'POST', { id: 'test-p', name: 'Test', desktopImageUrl: 'data:image/png;base64,abc' }, cookie))).status, 400);
  assert.equal((await projectRoute.POST(request('/api/admin/projects', 'POST', { id: 'test-p', name: 'Test', published: false }, cookie))).status, 201);
  const publicBefore = await (await publicRoute.GET()).json();
  assert.ok(!publicBefore.projects.some(p => p.id === 'test-p'), 'draft must not appear publicly');
  assert.equal((await projectIdRoute.PATCH(request('/api/admin/projects/test-p', 'PATCH', { published: true }, cookie), { params: Promise.resolve({ id: 'test-p' }) })).status, 200);
  const publicAfter = await (await publicRoute.GET()).json();
  assert.ok(publicAfter.projects.some(p => p.id === 'test-p'), 'published item should appear publicly');
  await portfolio.create('categories', { id: 'test-cat', labelFr: 'Test', labelEn: 'Test' });
  const changed = { ...settings, studioName: 'Updated' };
  for (const key of statKeys) changed[key] = `updated ${key} العربية`;
  assert.equal((await settingsRoute.PUT(request('/api/admin/settings', 'PUT', { ...changed, stat1Value: 123 }, cookie))).status, 400);
  assert.equal((await settingsRoute.PUT(request('/api/admin/settings', 'PUT', changed, cookie))).status, 200);
  const adminSettings = await (await settingsRoute.GET(request('/api/admin/settings', 'GET', undefined, cookie))).json();
  const publicSettings = (await (await publicRoute.GET()).json()).settings;
  for (const key of statKeys) {
    assert.equal(adminSettings[key], changed[key], `admin round trip ${key}`);
    assert.equal(publicSettings[key], changed[key], `public round trip ${key}`);
  }
  assert.equal(adminSettings.studioName, 'Updated');
  const branding = { ...changed, logoUrl: 'https://example.test/logo.webp', faviconUrl: 'https://example.test/icon.png' };
  for (const key of ['logoUrl', 'faviconUrl']) {
    assert.equal((await settingsRoute.PUT(request('/api/admin/settings', 'PUT', { ...branding, [key]: 'javascript:alert(1)' }, cookie))).status, 400);
  }
  assert.equal((await settingsRoute.PUT(request('/api/admin/settings', 'PUT', branding, cookie))).status, 200);
  const publicBranding = (await (await publicRoute.GET()).json()).settings;
  assert.equal(publicBranding.logoUrl, branding.logoUrl);
  assert.equal(publicBranding.faviconUrl, branding.faviconUrl);
  const cleared = { ...branding, logoUrl: '', faviconUrl: '/icon.png' };
  assert.equal((await settingsRoute.PUT(request('/api/admin/settings', 'PUT', cleared, cookie))).status, 200);
  const afterClear = await (await settingsRoute.GET(request('/api/admin/settings', 'GET', undefined, cookie))).json();
  assert.equal(afterClear.logoUrl, '');
  assert.equal(afterClear.faviconUrl, '/icon.png');
  assert.equal(mem.public.one('select logo_url from studio_settings where id = 1').logo_url, null);
  assert.equal((await projectIdRoute.DELETE(request('/api/admin/projects/test-p', 'DELETE', undefined, cookie), { params: Promise.resolve({ id: 'test-p' }) })).status, 200);
  await portfolio.remove('categories', 'test-cat');
  console.log('Portfolio smoke tests passed (in-memory database; RLS not tested).');
})().catch(error => { console.error(error); process.exitCode = 1; });
