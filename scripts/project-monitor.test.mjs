import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkDemo, checkWithRetry, report, syncAlert, githubAPI, DEMO_ORIGIN, ISSUE_TITLE } from './project-monitor.mjs';

const backend = 'https://' + 'a'.repeat(20) + '.supabase.co', key = 'sb_publishable_' + 'x'.repeat(24);
const reply = (status, body) => ({ status, text: async () => body });
function site(change = {}) {
  const calls = [];
  const routes = { '/': () => reply(200, '<script type="module" crossorigin src="/assets/index-Ab_1.js"></script>'),
    '/assets/index-Ab_1.js': () => reply(200, `const a="${backend}",b="${key}"`),
    '/api/owner-otp': () => reply(405, '{"ok":false,"code":"A_REQUEST_INVALID"}'),
    backend: () => reply(200, '{}'), ...change };
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    return url.startsWith(backend) ? routes.backend() : routes[url.slice(DEMO_ORIGIN.length)]();
  };
  return { fetchImpl, calls };
}
const failed = outcome => Object.fromEntries(outcome.results.filter(item => !item.ok).map(item => [item.id, item.code]));

test('a healthy demo passes every check with read-only requests', async () => {
  const { fetchImpl, calls } = site(), outcome = await checkDemo({ fetchImpl });
  assert.equal(outcome.ok, true); assert.deepEqual(outcome.results.map(item => item.id), ['page', 'bundle', 'api', 'backend']);
  assert.ok(calls.every(call => (call.init.method ?? 'GET') === 'GET' && call.init.redirect === 'error'));
  assert.deepEqual(calls.filter(call => call.init.headers?.apikey).map(call => call.url), [backend + '/auth/v1/health']);
});

test('each failure has its own fixed code', async () => {
  const cases = [
    [{ '/': () => reply(500, '') }, { page: 'HTTP_500', bundle: 'SKIPPED', backend: 'SKIPPED' }],
    [{ '/': () => reply(200, '<p>ok</p>') }, { page: 'NO_BUNDLE', bundle: 'SKIPPED', backend: 'SKIPPED' }],
    [{ '/assets/index-Ab_1.js': () => reply(200, '<!doctype html>') }, { bundle: 'NOT_JAVASCRIPT', backend: 'SKIPPED' }],
    [{ '/assets/index-Ab_1.js': () => reply(200, 'const a=1') }, { bundle: 'NO_BACKEND_CONFIG', backend: 'SKIPPED' }],
    [{ '/api/owner-otp': () => reply(200, '<!doctype html>') }, { api: 'NOT_JSON' }],
    [{ '/api/owner-otp': () => reply(500, '{"code":"X"}') }, { api: 'HTTP_500' }],
    [{ backend: () => reply(540, '') }, { backend: 'HTTP_540' }],
    [{ backend: () => { throw Object.assign(new Error(), { name: 'TimeoutError' }); } }, { backend: 'TIMEOUT' }],
    [{ backend: () => { throw new TypeError('fetch failed'); } }, { backend: 'UNREACHABLE' }],
  ];
  for (const [change, expected] of cases) {
    const outcome = await checkDemo(site(change));
    assert.equal(outcome.ok, false); assert.deepEqual(failed(outcome), expected);
  }
});

test('one transient failure recovers; a lasting one stops after three attempts', async () => {
  let count = 0; const waits = [], sleep = async ms => { waits.push(ms); };
  const once = site({ backend: () => reply(count++ ? 200 : 503, '') });
  assert.deepEqual((({ ok, attempt }) => ({ ok, attempt }))(await checkWithRetry({ ...once, sleep })), { ok: true, attempt: 2 });
  const down = await checkWithRetry({ ...site({ backend: () => reply(503, '') }), sleep });
  assert.equal(down.ok, false); assert.equal(down.attempt, 3); assert.deepEqual(waits, [20000, 20000, 20000]);
});

test('the report never exposes the backend URL or the browser key', async () => {
  for (const change of [{}, { backend: () => reply(503, key) }]) {
    const text = report({ ...await checkDemo(site(change)), attempt: 1 }, '2026-12-17T00:00:00.000Z', 'https://example.test/run');
    assert.equal(text.includes('supabase.co'), false); assert.equal(text.includes('sb_publishable_'), false);
  }
});

test('alerts open one issue, stay quiet while down and close on recovery', async () => {
  const calls = [], own = { number: 7, title: ISSUE_TITLE, user: { login: 'github-actions[bot]' } };
  const others = [{ ...own, number: 8, user: { login: 'someone' } }, { ...own, number: 9, title: 'khác' }, { ...own, number: 10, pull_request: {} }];
  const api = list => async (...args) => { calls.push(args); return args[0] === 'GET' ? list : {}; };
  const writes = () => calls.splice(0).filter(([method]) => method !== 'GET').map(([method, path]) => method + ' ' + path);
  assert.equal(await syncAlert({ ok: false }, 'b', api(others)), 'OPENED'); assert.deepEqual(writes(), ['POST issues']);
  assert.equal(await syncAlert({ ok: false }, 'b', api([own, ...others])), 'ALREADY_OPEN'); assert.deepEqual(writes(), []);
  assert.equal(await syncAlert({ ok: true }, 'b', api([own, ...others])), 'CLOSED');
  assert.deepEqual(writes(), ['POST issues/7/comments', 'PATCH issues/7']);
  assert.equal(await syncAlert({ ok: true }, 'b', api(others)), 'NONE'); assert.deepEqual(writes(), []);
  await assert.rejects(syncAlert({ ok: true }, 'b', async () => ({ message: 'x' })));
});

test('the GitHub client is bound to this repository and fails closed', async () => {
  assert.throws(() => githubAPI({ GITHUB_REPOSITORY: 'attacker/pos-cafe', GITHUB_TOKEN: 'x' }));
  assert.throws(() => githubAPI({ GITHUB_REPOSITORY: 'nguyentronglinh045/pos-cafe' }));
  const api = githubAPI({ GITHUB_REPOSITORY: 'nguyentronglinh045/pos-cafe', GITHUB_TOKEN: 'x' }, async () => ({ ok: false }));
  await assert.rejects(api('GET', 'issues'));
});

test('the schedule has only issue permission and no deployment secret', () => {
  const text = readFileSync(new URL('../.github/workflows/demo-monitor.yml', import.meta.url), 'utf8');
  assert.match(text, /schedule:/); assert.match(text, /contents: read/); assert.match(text, /issues: write/);
  assert.equal(/secrets\.|environment:/.test(text), false);
});
