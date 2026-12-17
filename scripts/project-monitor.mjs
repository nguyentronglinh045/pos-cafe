// Scheduled availability check of the public demo. It opens one GitHub issue
// when the demo is down and closes it after recovery. Read-only towards the
// application: no sign-in, no write, no OTP or pairing request.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export const DEMO_ORIGIN = 'https://pos-cafe-azure.vercel.app';
export const ISSUE_TITLE = '[Giám sát] Bản demo công khai không hoạt động';
const REPOSITORY = 'nguyentronglinh045/pos-cafe';
const ISSUE_AUTHOR = 'github-actions[bot]';
const TIMEOUT_MS = 15000, ATTEMPTS = 3, RETRY_MS = 20000, MAX_BODY = 8 * 1024 * 1024;

export const CHECKS = Object.freeze({
  page: 'Trang chủ',
  bundle: 'Bundle JavaScript',
  api: 'API của bản demo',
  backend: 'Dịch vụ đăng nhập (Supabase)',
});

class CheckFailure extends Error {
  constructor(code) { super(code); this.code = code; }
}
const fail = code => { throw new CheckFailure(code); };

async function read(fetchImpl, url, init = {}) {
  let response;
  try {
    response = await fetchImpl(url, { redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS), ...init });
    const body = await response.text();
    if (body.length > MAX_BODY) fail('TOO_LARGE');
    return { status: response.status, body };
  } catch (error) {
    if (error instanceof CheckFailure) throw error;
    return fail(error?.name === 'TimeoutError' ? 'TIMEOUT' : 'UNREACHABLE');
  }
}

// One pass. Public results hold only fixed codes and durations: the backend URL
// and the browser key are read from the bundle and never returned or logged.
export async function checkDemo({ fetchImpl = fetch, now = Date.now, origin = DEMO_ORIGIN } = {}) {
  const results = [];
  const run = async (id, action) => {
    const started = now();
    try { const value = await action(); results.push({ id, ok: true, ms: now() - started }); return value; }
    catch (error) {
      results.push({ id, ok: false, ms: now() - started, code: error instanceof CheckFailure ? error.code : 'CHECK_ERROR' });
      return null;
    }
  };
  const asset = await run('page', async () => {
    const { status, body } = await read(fetchImpl, origin + '/');
    if (status !== 200) fail('HTTP_' + status);
    // The SPA rewrite answers 200 for any path, so require the entry bundle.
    return /<script\b[^>]*\bsrc="(\/assets\/index-[A-Za-z0-9_-]+\.js)"/.exec(body)?.[1] ?? fail('NO_BUNDLE');
  });
  const backend = await run('bundle', async () => {
    if (!asset) fail('SKIPPED');
    const { status, body } = await read(fetchImpl, origin + asset);
    if (status !== 200) fail('HTTP_' + status);
    if (/^\s*</.test(body)) fail('NOT_JAVASCRIPT');
    const url = /https:\/\/[a-z]{20}\.supabase\.co/.exec(body)?.[0], key = /sb_publishable_[A-Za-z0-9_-]{16,256}/.exec(body)?.[0];
    return url && key ? { url, key } : fail('NO_BACKEND_CONFIG');
  });
  await run('api', async () => {
    // GET is refused by design; the JSON refusal proves the function is running.
    const { status, body } = await read(fetchImpl, origin + '/api/owner-otp');
    let code; try { code = JSON.parse(body).code; } catch { fail('NOT_JSON'); }
    if (status !== 405 || code !== 'A_REQUEST_INVALID') fail('HTTP_' + status);
  });
  await run('backend', async () => {
    if (!backend) fail('SKIPPED');
    const { status } = await read(fetchImpl, backend.url + '/auth/v1/health', { headers: { apikey: backend.key } });
    if (status !== 200) fail('HTTP_' + status);
  });
  return { ok: results.every(item => item.ok), results };
}

// A single slow or dropped request must not raise an alert.
export async function checkWithRetry(options = {}) {
  const sleep = options.sleep ?? (ms => new Promise(done => setTimeout(done, ms)));
  for (let attempt = 1; ; attempt++) {
    const outcome = { ...await checkDemo(options), attempt };
    if (outcome.ok || attempt >= ATTEMPTS) return outcome;
    await sleep(RETRY_MS);
  }
}

export function report(outcome, checkedAt, runURL) {
  return [`Kiểm lúc ${checkedAt} (${outcome.attempt} lần thử).`, '', '| Phép kiểm | Kết quả | Thời gian |', '| --- | --- | --- |',
    ...outcome.results.map(item => `| ${CHECKS[item.id]} | ${item.ok ? 'Đạt' : `Lỗi \`${item.code}\``} | ${item.ms} ms |`),
    '', `Lượt kiểm: ${runURL}`].join('\n');
}

export async function syncAlert(outcome, body, api) {
  const issues = await api('GET', 'issues?state=open&per_page=100&sort=created&direction=desc');
  if (!Array.isArray(issues)) throw new Error('PROJECT_MONITOR_ALERT');
  const open = issues.filter(item => !item.pull_request && item.title === ISSUE_TITLE && item.user?.login === ISSUE_AUTHOR);
  if (!outcome.ok) {
    if (open.length) return 'ALREADY_OPEN';
    await api('POST', 'issues', { title: ISSUE_TITLE, body });
    return 'OPENED';
  }
  for (const issue of open) {
    await api('POST', `issues/${issue.number}/comments`, { body: 'Bản demo đã hoạt động lại.\n\n' + body });
    await api('PATCH', `issues/${issue.number}`, { state: 'closed', state_reason: 'completed' });
  }
  return open.length ? 'CLOSED' : 'NONE';
}

export function githubAPI(env, fetchImpl = fetch) {
  if (env.GITHUB_REPOSITORY !== REPOSITORY || !env.GITHUB_TOKEN) throw new Error('PROJECT_MONITOR_ENV');
  return async (method, path, body) => {
    const response = await fetchImpl(`https://api.github.com/repos/${REPOSITORY}/${path}`, { method, redirect: 'error',
      signal: AbortSignal.timeout(TIMEOUT_MS), ...(body ? { body: JSON.stringify(body) } : {}),
      headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${env.GITHUB_TOKEN}`, 'x-github-api-version': '2022-11-28' } });
    if (!response.ok) throw new Error('PROJECT_MONITOR_ALERT');
    return response.json();
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const outcome = await checkWithRetry();
    const text = report(outcome, new Date().toISOString(),
      `https://github.com/${REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID ?? 'local'}`);
    console.log(text);
    if (process.argv[2] !== '--check-only') {
      if (process.env.GITHUB_STEP_SUMMARY) (await import('node:fs')).appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + '\n');
      console.log('ALERT ' + await syncAlert(outcome, text, githubAPI(process.env)));
    }
    if (!outcome.ok) process.exitCode = 1;
  } catch { console.log('PROJECT_MONITOR_ERROR'); process.exitCode = 1; }
}
