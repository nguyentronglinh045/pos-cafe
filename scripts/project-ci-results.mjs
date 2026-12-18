import { createHash } from 'node:crypto';
import { stripVTControlCharacters } from 'node:util';
import { lstatSync, realpathSync } from 'node:fs';
import { resolve, sep, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {publicEdgeResolution,edgeProbeFailureMetrics,EDGE_PROBE_PUBLIC_LIMITS} from './permission-edge-resolution.mjs';

export const PROJECT_REPOSITORY = 'nguyentronglinh045/pos-cafe';
export const PROJECT_REPOSITORY_ID = 1263057386;
// Current-main lane; UI tools are calibrated, app UI acceptance remains separate.
export const PROJECT_PHASES = Object.freeze(['install', 'build', 'unit', 'tooling', 'node-tools', 'browser',
  'runtime-reporters', 'edge-resolution', 'permission-static', 'permission-pg16', 'ui-tools', 'ui-remake-selftest', 'ui-audit-selftest', 'smoke-discovery', 'smoke-preflight', 'smoke', 'ui-selftest', 'ui-audit']);
// The phases run as three lanes on separate disposable runners. Each lane keeps
// the PROJECT_PHASES order; install and browser are per-runner setup, every
// other phase belongs to exactly one lane.
export const PROJECT_LANES = Object.freeze({
  core: Object.freeze(['install', 'build', 'unit', 'tooling', 'node-tools', 'browser', 'edge-resolution', 'permission-static', 'permission-pg16']),
  ui: Object.freeze(['install', 'browser', 'runtime-reporters', 'ui-tools', 'ui-remake-selftest', 'ui-audit-selftest',
    'smoke-discovery', 'smoke-preflight', 'smoke', 'ui-selftest']),
  audit: Object.freeze(['install', 'browser', 'ui-audit']),
});
export const projectLanePhases = lane => {
  if (typeof lane !== 'string' || !Object.hasOwn(PROJECT_LANES, lane)) throw new Error('PROJECT_CI_LANE_INVALID');
  return PROJECT_LANES[lane];
};
export const PROJECTS = Object.freeze(['desktop', 'tablet-landscape', 'phone-landscape', 'small-landscape', 'portrait', 'demo-runbook']);
export const hash = value => createHash('sha256').update(value).digest('hex');
const reject = () => { throw new Error('PROJECT_CI_RESULT_INVALID'); };
const integer = n => Number.isSafeInteger(n) && n >= 0;
export const NODE_FAILURE_ERRNOS = Object.freeze(['ENOENT', 'ENOTDIR', 'EACCES', 'EPERM', 'EEXIST', 'EISDIR',
  'ENOSPC', 'EMFILE', 'ENFILE', 'ENOTEMPTY', 'EXDEV']);
const NODE_FAILURE_PUBLIC_LIMITS = Object.freeze({nodeFailureCount:10000, nodeFailureLine:1000000,
  nodeFailureColumn:1000000, nodeFailureErrnoOrdinal:NODE_FAILURE_ERRNOS.length});
// Keep source membership private and attached to the parser's actual object.
// A cloned/forged diagnostic cannot extend the public script-path allowlist.
const nodeFailureFiles = new WeakMap();
const scriptTestPath = value => typeof value === 'string' && /^(?:scripts\/[A-Za-z0-9_./-]+|ui-(?:audit|remake)\/[A-Za-z0-9_.-]+)\.test\.mjs$/.test(value)
  && value.split('/').every(part => part !== '' && part !== '.' && part !== '..');
// Two phases run node:test; each may name only its own tracked test files.
const nodeTestPhase = path => path.startsWith('scripts/') ? 'node-tools' : 'ui-tools';

// This is a deliberately narrow reader of Node's TAP reporter, not a YAML
// parser. Never inspect error/expected/actual/stack text or a test's title.
export function nodeTapFailureDiagnostics(output, expectedFiles = [], root = '') {
  if (typeof output !== 'string' || !/^TAP version 13(?:\r?\n|$)/.test(output)) return null;
  const result = {codes:['COMMAND_FAILED', 'REPORT_MISSING'], metrics:{}, failedFiles:[]};
  if (output.length > 8 * 1024 ** 2) return result;
  const lines = output.replaceAll('\r\n', '\n').split('\n');
  if (lines.length > 200000) return result;
  const expected = new Set(expectedFiles.filter(scriptTestPath));
  const prefix = root.replaceAll('\\', '/').replace(/\/$/, '') + '/';
  const scalar = value => {
    if (/^'(?:[^']|'')*'$/.test(value)) return value.slice(1, -1).replaceAll("''", "'");
    if (/^"[^\r\n]*"$/.test(value)) { try { const v = JSON.parse(value); return typeof v === 'string' ? v : null; } catch { return null; } }
    return null;
  };
  for (let i = 1; i < lines.length; i++) {
    const record = /^( {0,128})(not ok|ok) [1-9][0-9]{0,5}(?: -[^\r\n]*)?$/.exec(lines[i]);
    if (!record || lines[i].length > 8192 || lines[i + 1] !== record[1] + '  ---') continue;
    const indent = record[1] + '  ', values = {}, seen = new Set();
    let end = i + 2, size = 0, valid = true;
    for (; end < lines.length && lines[end] !== indent + '...'; end++) {
      size += lines[end].length + 1;
      if (size > 65536 || end - i > 4096 || lines[end].length > 8192) valid = false;
      if (!lines[end].startsWith(indent)) valid = false;
      const field = /^(location|code): (.*)$/.exec(lines[end].slice(indent.length));
      if (!field || !lines[end].startsWith(indent)) continue;
      if (seen.has(field[1])) valid = false;
      seen.add(field[1]); values[field[1]] = scalar(field[2]);
      if (values[field[1]] === null) valid = false;
    }
    if (end === lines.length) break; // A truncated block proves no new fact.
    i = end; // Includes passing blocks: fake records inside their bodies are data.
    if (!valid || record[2] !== 'not ok' || /\s#\s*(?:TODO|SKIP)\b/i.test(record[0])) continue;
    const location = typeof values.location === 'string' && /^(.*):([1-9][0-9]{0,6}):([1-9][0-9]{0,6})$/.exec(values.location);
    if (!location || Number(location[2]) > 1000000 || Number(location[3]) > 1000000) continue;
    let path = location[1];
    // Node's single-quoted TAP location escapes Windows backslashes twice.
    if (/^[A-Za-z]:\\\\/.test(path)) path = path.replaceAll('\\\\', '\\');
    path = path.replaceAll('\\', '/');
    if (path.split('/').some(part => part === '.' || part === '..') || /%(?:2e|2f|5c)/i.test(path)) continue;
    if (path.startsWith('file:')) {
      try { const url = new URL(path); if (url.hostname || url.search || url.hash) continue; path = fileURLToPath(url).replaceAll('\\', '/'); }
      catch { continue; }
    }
    const file = root && path.startsWith(prefix) ? path.slice(prefix.length) : path;
    if (!scriptTestPath(file) || !expected.has(file)) continue;
    result.metrics.nodeFailureCount = (result.metrics.nodeFailureCount ?? 0) + 1;
    if (!result.failedFiles.length) {
      result.metrics.nodeFailureLine = Number(location[2]); result.metrics.nodeFailureColumn = Number(location[3]);
      const ordinal = NODE_FAILURE_ERRNOS.indexOf(values.code) + 1;
      if (ordinal) result.metrics.nodeFailureErrnoOrdinal = ordinal;
    }
    if (!result.failedFiles.includes(file) && result.failedFiles.length < 32) result.failedFiles.push(file);
    if (result.metrics.nodeFailureCount === NODE_FAILURE_PUBLIC_LIMITS.nodeFailureCount) break;
  }
  if (result.failedFiles.length) {
    result.codes = ['COMMAND_FAILED', 'NODE_TEST_FAILURE'];
    nodeFailureFiles.set(result, new Set(result.failedFiles));
  }
  return result;
}
const SMOKE_STEP_FILES = Object.freeze(['tests/smoke/pos-cafe.spec.ts', 'tests/smoke/helpers.ts',
  'tests/smoke/permission-ui-closeout.spec.ts', 'tests/smoke/demo-runbook.spec.ts', 'tests/smoke/report-presentation.spec.ts']);
const SMOKE_STEP_LOCATORS = Object.freeze(['landing-screen', 'store-pairing-screen', 'passcode-screen',
  'floor-page', 'order-drawer', 'submit-order-button']);
const TRACE_SCREENS = Object.freeze(['landing-screen', 'store-pairing-screen', 'passcode-screen', 'floor-view',
  'compatibility-update-gate', 'required-pin-change-screen', 'rotate-guidance', 'create-store-screen']);
const NATIVE_FATAL_FILES = Object.freeze(['platform-posix.cc','sandbox.cc','virtual-memory.cc','heap.cc','api.cc','compiler.cc','isolate.cc',
  'objects.cc','js-objects.cc','partition_address_space.cc','page_allocator_internals_posix.cc','platform_thread_posix.cc','message_pump_epoll.cc',
  'platform_shared_memory_region_posix.cc','shared_memory_mapping.cc','sandbox_linux.cc','sandbox_seccomp_bpf_linux.cc','zygote_linux.cc',
  'zygote_host_impl_linux.cc','render_process_host_impl.cc','render_frame_impl.cc','logging.cc']);
const SMOKE_STEP_CATEGORIES = Object.freeze(['pw:api', 'expect', 'fixture', 'hook', 'test.step', 'test.error']);
const SMOKE_STEP_APIS = Object.freeze([/browserType\.launch|^Launch browser/i, /browser\.newContext|^Create context/i,
  /browserContext\.newPage|^Create page/i, /page\.goto|^Navigate to/i, /locator\.click|^Click /i,
  /locator\.fill|^Fill /i, /toBeVisible/, /toBeHidden/, /browserContext\.close/, /browser\.close/,
  /page\.waitForLoadState/, /page\.waitForURL/]);
export function smokeStepDiagnostic(step, root) {
  if (!step?.error) return null;
  const message = typeof step.error.message === 'string' ? stripVTControlCharacters(step.error.message.slice(0, 1024 ** 2)) : '';
  const title = typeof step.title === 'string' ? step.title.slice(0, 4096) : '';
  const locatorText = title + '\n' + (/^\s*Locator:\s*([^\r\n]*)/m.exec(message)?.[1] ?? '');
  const locator = SMOKE_STEP_LOCATORS.findIndex(id => locatorText.includes(`getByTestId('${id}')`) || locatorText.includes(`getByTestId("${id}")`)) + 1;
  const location = step.location ?? step.error.location;
  const path = typeof location?.file === 'string' ? location.file.replaceAll('\\', '/') : '';
  const prefix = root.replaceAll('\\', '/').replace(/\/$/, '') + '/';
  const file = path.startsWith(prefix) ? path.slice(prefix.length) : path;
  const known = SMOKE_STEP_FILES.includes(file) && integer(location?.line) && location.line > 0 && location.line <= 1000000
    && integer(location?.column) && location.column > 0 && location.column <= 1000000;
  return { schemaVersion: 'pos-smoke-step-v1', categoryOrdinal: SMOKE_STEP_CATEGORIES.indexOf(step.category) + 1,
    apiOrdinal: SMOKE_STEP_APIS.findIndex(pattern => pattern.test(title)) + 1,
    locatorOrdinal: locator, file: known ? file : null, line: known ? location.line : null, column: known ? location.column : null,
    durationMs: integer(step.duration) && step.duration <= 480000 ? step.duration : null };
}

// Optional Playwright reporter, loaded from this already pinned checker module.
// It only observes failures; it has no onEnd/status override or test mutation.
export default class SmokeFailureReporter {
  constructor() { this.emitted = 0; this.buffers = new Map(); }
  onBegin(config) { this.rootDir = config.rootDir; }
  onTestBegin(_test, result) {
    if (this.buffers.size < 64) this.buffers.set(result, new Map());
  }
  onStepEnd(_test, result, step) {
    const map = this.buffers.get(result), key = smokeErrorKey(step?.error);
    if (!map || !key) return;
    const entry = map.get(key);
    if (entry) {
      let parent = entry.step;
      for (let depth = 0; parent && depth < 64; depth++, parent = parent.parent)
        if (parent === step) return;
      entry.count = Math.min(2, entry.count + 1);
    } else if (map.size < 128) {
      const fields = smokeStepDiagnostic(step, this.rootDir);
      map.set(key, { count: 1, step, fields: { categoryOrdinal: fields.categoryOrdinal,
        apiOrdinal: fields.apiOrdinal, locatorOrdinal: fields.locatorOrdinal, durationMs: fields.durationMs } });
    }
  }
  onTestEnd(test, result) {
    const map = this.buffers.get(result);
    this.buffers.delete(result);
    const statusOrdinal = ['failed', 'timedOut', 'interrupted'].indexOf(result.status) + 1;
    if (!statusOrdinal || this.emitted >= 32) return;
    const entry = map?.get(smokeErrorKey(result.errors?.[0]));
    const record = { schemaVersion: 'pos-smoke-terminal-v1',
      caseDigest: hash(`${test.parent.project()?.name}|${relative(this.rootDir, test.location.file).replaceAll('\\', '/')}|${test.location.line}|${test.title}`),
      retry: result.retry, statusOrdinal, step: entry?.count === 1 ? entry.fields : null };
    const line = 'PROJECT_SMOKE_TERMINAL_STEP ' + JSON.stringify(record);
    if (Buffer.byteLength(line) <= 512) { this.emitted++; console.log(line); }
  }
}

const architectureFile = 'src/architectureBoundaries.test.ts';
const architectureSuite = 'architecture boundaries';
const foundationTitle = 'keeps foundation layers pure and dependency-light';
const foundationErrors = ['test-timeout', 'hook-timeout', 'assertion', 'io'];

function foundationErrorKind(error) {
  if (error?.name === 'AssertionError') return 'assertion';
  if (NODE_FAILURE_ERRNOS.includes(error?.code) || error?.code === 'EIO') return 'io';
  // Vitest 4's JSON reporter prefers stack, which can lose the native timeout message.
  if (error?.name === 'Error' && typeof error.message === 'string') {
    const match = /^(Test|Hook) timed out in (\d+)ms\.\n/.exec(error.message);
    if (match) {
      const hook = match[1] === 'Hook';
      const suffix = `If this is a long-running ${hook ? 'hook' : 'test'}, pass a timeout value as the last argument or configure it globally with "${hook ? 'hookTimeout' : 'testTimeout'}".`;
      if (error.message === match[0] + suffix) return hook ? 'hook-timeout' : 'test-timeout';
    }
  }
  return 'unknown';
}

export class ArchitectureCaseReporter {
  onTestCaseResult(test) {
    if (test.fullName !== architectureSuite + ' > ' + foundationTitle
      || resolve(test.module.moduleId) !== resolve(architectureFile)) return;
    const result = test.result();
    if (result.state !== 'failed') return;
    const errors = result.errors ?? [];
    test.meta().foundationErrorKind = errors.length === 1 ? foundationErrorKind(errors[0]) : 'unknown';
  }
}

export function foundationAssertion(report, root) {
  const target = resolve(root, architectureFile);
  if (!Array.isArray(report?.testResults)) return;
  const files = report.testResults.filter(file => typeof file?.name === 'string' && resolve(file.name) === target);
  if (files.length !== 1 || !Array.isArray(files[0].assertionResults)) return;
  const cases = files[0].assertionResults.filter(item => item?.fullName === architectureSuite + ' ' + foundationTitle);
  if (cases?.length === 1 && ['passed', 'failed'].includes(cases[0].status)) return cases[0];
}

function publicArchitectureCase(assertion) {
  const result = {};
  const ms = assertion.duration;
  if (Number.isFinite(ms) && ms >= 0 && ms <= 480000) result.durationMs = Math.round(ms);
  if (assertion.status === 'failed') {
    const kind = assertion.meta?.foundationErrorKind;
    result.errorKind = foundationErrors.includes(kind) ? kind : 'unknown';
  }
  return result;
}

function smokeErrorKey(error) {
  if (typeof error?.message !== 'string' || typeof error?.stack !== 'string'
    || Buffer.byteLength(error.message) > 1024 ** 2 || Buffer.byteLength(error.stack) > 1024 ** 2
    || !/^\s*at\s+/m.test(error.stack)) return null;
  return hash(JSON.stringify([error.message, error.stack]));
}

function smokeCaseDigest(spec, test) {
  return typeof spec.file === 'string' && typeof spec.title === 'string' && typeof test.projectName === 'string'
    && integer(spec.line) && spec.line > 0 ? hash(`${test.projectName}|${spec.file}|${spec.line}|${spec.title}`) : null;
}

function smokeErrorLocation(location, expectedFiles, root) {
  if (typeof location?.file !== 'string' || !integer(location.line) || location.line < 1 || location.line > 1000000
    || !integer(location.column) || location.column < 1 || location.column > 1000000) return null;
  let path = location.file.replaceAll('\\', '/');
  if (path.split('/').some(part => part === '.' || part === '..') || /%(?:2e|2f|5c)/i.test(path)) return null;
  if (path.startsWith('file:')) {
    try { const url = new URL(path); if (url.hostname || url.search || url.hash) return null; path = fileURLToPath(url).replaceAll('\\', '/'); }
    catch { return null; }
  }
  const prefix = root.replaceAll('\\', '/').replace(/\/$/, '') + '/';
  const file = root && path.startsWith(prefix) ? path.slice(prefix.length) : path;
  return /^tests\/smoke\/[A-Za-z0-9_./-]+\.(?:ts|mjs)$/.test(file) && expectedFiles.includes(file) && SMOKE_STEP_FILES.includes(file)
    ? { file, line: location.line, column: location.column } : null;
}

function smokeStackLocations(stack, expectedFiles, root) {
  const locations = [];
  for (const line of typeof stack === 'string' ? stack.split(/\r\n|\r|\n/) : []) {
    if (!/^\s*at\s/.test(line)) continue;
    let frame = line.replace(/^\s*at\s+(?:async\s+)?/, '').trim();
    if (frame.endsWith(')')) frame = frame.slice(frame.lastIndexOf('(') + 1, -1);
    const match = /^(.*):([0-9]+):([0-9]+)$/.exec(frame);
    const location = match && smokeErrorLocation({file: match[1], line: Number(match[2]), column: Number(match[3])}, expectedFiles, root);
    if (location) locations.push(location);
  }
  return locations;
}

function smokeTerminalRecord(outputLines, digest, result) {
  const candidates = [];
  let candidateCount = 0;
  for (const [index, line] of outputLines.entries()) if (line.includes('PROJECT_SMOKE_TERMINAL_STEP')) {
    candidateCount++;
    if (candidateCount <= 64) candidates.push({line, index});
  }
  if (!digest || candidateCount > 64) return null;
  const exact = (value, keys) => value && !Array.isArray(value) && typeof value === 'object'
    && Object.keys(value).sort(compareDefaultOrder).join(',') === keys;
  const ordinal = (value, max) => integer(value) && value <= max;
  const matches = [];
  for (const {line, index} of candidates) {
    if (Buffer.byteLength(line) > 1024 || !line.trimStart().startsWith('PROJECT_SMOKE_TERMINAL_STEP ')) continue;
    let r; try { r = JSON.parse(line.trimStart().slice('PROJECT_SMOKE_TERMINAL_STEP '.length)); } catch { continue; }
    if (!exact(r, 'caseDigest,retry,schemaVersion,statusOrdinal,step') || r.schemaVersion !== 'pos-smoke-terminal-v1'
      || typeof r.caseDigest !== 'string' || !/^[a-f0-9]{64}$/.test(r.caseDigest) || !ordinal(r.retry, 100)
      || !ordinal(r.statusOrdinal, 3) || r.statusOrdinal < 1) continue;
    if (r.step !== null && (!exact(r.step, 'apiOrdinal,categoryOrdinal,durationMs,locatorOrdinal')
      || !ordinal(r.step.categoryOrdinal, SMOKE_STEP_CATEGORIES.length) || !ordinal(r.step.apiOrdinal, SMOKE_STEP_APIS.length)
      || !ordinal(r.step.locatorOrdinal, SMOKE_STEP_LOCATORS.length)
      || !(r.step.durationMs === null || ordinal(r.step.durationMs, 480000)))) continue;
    if (r.caseDigest === digest && r.retry === result.retry && r.statusOrdinal === ['failed', 'timedOut', 'interrupted'].indexOf(result.status) + 1)
      matches.push({record:r, index});
  }
  return matches.length === 1 ? matches[0] : null;
}

function smokeOutputCrashIndex(lines) {
  return lines.findIndex(line => {
    if (/^[^\r\n{]*\bpw:browser\b[^\r\n]{0,160}Received signal (4|5|6|11)\b/.test(line)) return true;
    if (line.length > 4096 || !/^[^\r\n{]*\bpw:protocol\b[^\r\n{]{0,64}\bRECV[^\r\n{]{0,16}\{/.test(line)) return false;
    try { const event = JSON.parse(line.slice(line.indexOf('{')).replace(/\s+\+[0-9]+(?:\.[0-9]+)?(?:ms|s|m|h)\s*$/, ''));
      return event?.method === 'Inspector.targetCrashed' || event?.method === 'Target.targetCrashed'; } catch { return false; }
  });
}

// Read only the failed preflight's own trace. unzip streams selected JSONL to
// RAM; it never extracts files. Every subprocess and decoded payload is bounded.
export function smokeTraceDiagnostics(report, root, expectedFiles, run = execFileSync) {
  const facts = { traceRefusalOrdinal: 1 };
  const unavailable = () => ({ codes: ['TRACE_UNAVAILABLE'], metrics: facts, failedFiles: [] });
  try {
    const attachments = [], queue = [...(report?.suites ?? [])];
    for (let n = 0; queue.length && n < 10000; n++) {
      const suite = queue.shift();
      queue.push(...(suite.suites ?? []).slice(0, 10000 - queue.length));
      for (const spec of suite.specs ?? []) for (const test of spec.tests ?? [])
        for (const result of test.results ?? []) if (['failed', 'timedOut', 'interrupted'].includes(result.status))
          attachments.push(...(result.attachments ?? []).filter(a => a.name === 'trace' && a.contentType === 'application/zip'));
    }
    facts.traceRefusalOrdinal = 2; facts.traceAttachmentCount = Math.min(10000, attachments.length);
    if (queue.length || attachments.length !== 1 || typeof attachments[0].path !== 'string') return unavailable();
    facts.traceRefusalOrdinal = 3;
    const file = resolve(attachments[0].path), directory = resolve(root, 'test-results') + sep;
    if (!file.startsWith(directory) || realpathSync(file) !== file) return unavailable();
    facts.traceRefusalOrdinal = 4;
    const info = lstatSync(file);
    facts.traceCompressedBytes = Math.min(32 * 1024 ** 2 + 1, info.size);
    if (!info.isFile() || info.isSymbolicLink() || info.size < 1 || info.size > 32 * 1024 ** 2) return unavailable();
    const options = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 10000, maxBuffer: 1024 ** 2,
      env: { PATH: process.env.PATH, LANG: 'C', ...(process.env.SystemRoot ? { SystemRoot: process.env.SystemRoot } : {}) } };
    facts.traceRefusalOrdinal = 5;
    const names = run('unzip', ['-Z1', file], options).trim().split(/\r?\n/);
    facts.traceRefusalOrdinal = 6; facts.traceEntryCount = Math.min(4097, names.length);
    if (names.length > 4096 || new Set(names).size !== names.length) return unavailable();
    const selected = names.filter(name => /^[A-Za-z0-9_-]+\.(?:trace|network)$/.test(name));
    facts.traceSelectedCount = Math.min(33, selected.length);
    if (!selected.some(name => name.endsWith('.trace')) || selected.length > 32) return unavailable();
    facts.traceRefusalOrdinal = 7;
    // Playwright's test.trace has no final newline. Read members separately so
    // its last event cannot be concatenated with the next member's first event.
    const chunks = [], deadline = Date.now() + 10000;
    let decodedBytes = 0;
    for (const name of selected) {
      const timeout = deadline - Date.now();
      if (timeout <= 0) throw Object.assign(new Error('TRACE_READ_TIMEOUT'), { code: 'ETIMEDOUT' });
      const chunk = run('unzip', ['-p', file, name], { ...options, timeout, maxBuffer: Math.max(1, 16 * 1024 ** 2 - decodedBytes) });
      if (typeof chunk !== 'string') reject();
      decodedBytes += Buffer.byteLength(chunk) + (chunks.length ? 1 : 0);
      if (decodedBytes > 16 * 1024 ** 2) { facts.traceRefusalOrdinal = 8; reject(); }
      chunks.push(chunk);
    }
    const text = chunks.join('\n');
    const result = smokeTraceEvents(text, expectedFiles, facts);
    delete facts.traceRefusalOrdinal;
    return { ...result, metrics: { ...facts, ...result.metrics } };
  } catch (error) {
    const ioOrdinal = ['ENOENT','ENOTDIR','EACCES','EPERM','ELOOP','EINVAL'].indexOf(error?.code) + 1;
    if (ioOrdinal) facts.traceIOOrdinal = ioOrdinal;
    if (Number.isInteger(error?.status) && error.status >= 0 && error.status <= 255) facts.traceToolExitCode = error.status;
    if (error?.code === 'ETIMEDOUT') facts.traceToolTimedOut = 1;
    if (['ENOBUFS', 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER'].includes(error?.code)) facts.traceToolOverflow = 1;
    return unavailable();
  }
}

export function smokeTraceEvents(text, expectedFiles, facts = {}) {
  facts.traceRefusalOrdinal = 8;
  if (typeof text !== 'string' || Buffer.byteLength(text) > 16 * 1024 ** 2) reject();
  facts.traceDecodedBytes = Buffer.byteLength(text);
  const lines = text.split('\n').filter(Boolean);
  if (lines.length > 10000) reject();
  const events = lines.map((line, index) => { facts.traceParseLine = index + 1; return JSON.parse(line); });
  delete facts.traceParseLine;
  facts.traceRefusalOrdinal = 9;
  const contexts = events.filter(event => event?.type === 'context-options');
  facts.traceContextCount = contexts.length;
  const context = contexts.find(event => event.origin === 'library') ?? contexts[0];
  if (integer(context?.version) && context.version <= 1000000) facts.traceContextVersion = context.version;
  const version = /^(\d+)\.(\d+)\.(\d+)$/.exec(context?.playwrightVersion ?? '');
  if (version && version.slice(1).every(n => Number(n) <= 1000000))
    [facts.traceVersionMajor, facts.traceVersionMinor, facts.traceVersionPatch] = version.slice(1).map(Number);
  if (['chromium','firefox','webkit'].includes(context?.browserName)) facts.traceBrowserOrdinal = ['chromium','firefox','webkit'].indexOf(context.browserName) + 1;
  if (!events.some(event => event?.type === 'context-options' && event.version === 8
    && event.playwrightVersion === '1.60.0' && event.browserName === 'chromium')) reject();
  const codes = new Set(), metrics = { traceReadable: 1, tracePageErrors: 0, traceConsoleErrors: 0,
    traceConsoleWarnings: 0, traceHttp4xx: 0, traceHttp5xx: 0, traceHttp2xx: 0 }, failedFiles = [];
  const classify = value => {
    if (typeof value !== 'string') return;
    for (const [code, pattern] of Object.entries({ JS_TYPE_ERROR: /\bTypeError\b/, JS_REFERENCE_ERROR: /\bReferenceError\b/,
      JS_SYNTAX_ERROR: /\bSyntaxError\b/, JS_RANGE_ERROR: /\bRangeError\b/,
      REACT_UPDATE_DEPTH: /Maximum update depth exceeded/i, REACT_UNSTABLE_SNAPSHOT: /result of getSnapshot should be cached/i,
      JS_STACK_OVERFLOW: /Maximum call stack size exceeded/i, MODULE_EXPORT_MISSING: /does not provide an export named/i }))
      if (pattern.test(value)) codes.add(code);
    // Served module coordinates are observed generated-code locations, not a
    // claim that browser stacks were mapped back to original TS/TSX lines.
    for (const match of value.matchAll(/http:\/\/127\.0\.0\.1:5175\/(src\/[A-Za-z0-9_./-]+\.(?:tsx?|mjs))(?:\?[^\s):]{0,256})?:(\d+):(\d+)/g)) {
      const [, file, line, column] = match;
      if (!expectedFiles.includes(file) || file.split('/').includes('..') || failedFiles.includes(file) || failedFiles.length >= 32) continue;
      failedFiles.push(file);
      if (metrics.traceModuleLine === undefined && Number(line) > 0 && Number(line) <= 1000000
        && Number(column) > 0 && Number(column) <= 1000000) {
        metrics.traceModuleLine = Number(line); metrics.traceModuleColumn = Number(column);
      }
    }
  };
  facts.traceRefusalOrdinal = 10;
  for (const event of events) {
    if (!event || typeof event !== 'object') reject();
    if (event.type === 'console' && ['error', 'warning', 'warn'].includes(event.messageType)) {
      metrics[event.messageType === 'error' ? 'traceConsoleErrors' : 'traceConsoleWarnings']++;
      classify(event.text);
    } else if (event.type === 'event' && event.class === 'BrowserContext' && event.method === 'pageError') {
      metrics.tracePageErrors++;
      const error = event.params?.error?.error;
      classify(error?.name); classify(error?.message); classify(error?.stack);
    } else if (event.type === 'resource-snapshot') {
      const status = event.snapshot?.response?.status;
      if (Number.isInteger(status) && status >= 200 && status <= 299) metrics.traceHttp2xx++;
      if (Number.isInteger(status) && status >= 400 && status <= 499) metrics.traceHttp4xx++;
      if (Number.isInteger(status) && status >= 500 && status <= 599) metrics.traceHttp5xx++;
    }
  }
  Object.assign(metrics, smokeTraceSnapshotFacts(events));
  Object.assign(metrics, smokeTraceExpectFacts(events));
  delete facts.traceRefusalOrdinal;
  return { codes: [...codes], metrics, failedFiles };
}

export function smokeTraceExpectFacts(events) {
  const calls = new Map(), facts = { traceExpectCalls: 0 };
  for (const event of events) {
    if (event?.type === 'before' && event.class === 'Frame' && event.method === 'expect'
      && event.params?.expression === 'to.be.visible' && typeof event.params.selector === 'string'
      && event.params.selector === 'internal:testid=[data-testid="landing-screen"s]' && typeof event.callId === 'string'
      && calls.size < 32 && !calls.has(event.callId)) {
      calls.set(event.callId, event); facts.traceExpectCalls++;
    } else if (event?.type === 'after' && calls.has(event.callId)) {
      const before = calls.get(event.callId), result = event.result;
      for (const name of Object.keys(facts)) if (name !== 'traceExpectCalls') delete facts[name];
      for (const name of ['timeout', 'timeoutForLogs']) if (integer(before.params[name]) && before.params[name] <= 480000)
        facts[name === 'timeout' ? 'traceExpectTimeoutMs' : 'traceExpectLogTimeoutMs'] = before.params[name];
      if (typeof result?.matches === 'boolean') facts.traceExpectMatches = result.matches ? 1 : 0;
      if (typeof result?.timedOut === 'boolean') facts.traceExpectTimedOut = result.timedOut ? 1 : 0;
      const value = result?.received?.value;
      const scalar = value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 1;
      // Dispatcher trace results contain protocol SerializedValue, not raw JS.
      facts.traceExpectReceivedOrdinal = value === undefined || (scalar && value.v === 'undefined') ? 0
        : scalar && value.s === 'visible' ? 1 : scalar && value.s === 'hidden' ? 2 : 3;
      const errorName = ['Expect', 'Error', 'TimeoutError', 'TargetClosedError'].indexOf(event.error?.name) + 1;
      if (errorName) facts.traceExpectErrorOrdinal = errorName;
      if (Number.isFinite(event.endTime) && Number.isFinite(before.startTime)) {
        const duration = event.endTime - before.startTime;
        if (duration >= 0 && duration <= 480000) facts.traceExpectDurationMs = Math.round(duration);
      }
    }
  }
  return facts;
}

// Resolve only fixed element counts, never HTML/text/attributes. Trace references
// index non-reference nodes in post-order, including text nodes (Playwright v8).
export function smokeTraceSnapshotFacts(events) {
  const frames = new Map(), facts = { traceMainFrameSnapshots: 0, traceSnapshotComplete: 0 };
  const invalidate = () => {
    facts.traceSnapshotComplete = 0;
    for (const name of ['traceScreenMask', 'traceLandingNodes', 'traceAppRootNodes']) delete facts[name];
  };
  let visited = 0;
  for (const event of events) {
    const snapshot = event?.type === 'frame-snapshot' ? event.snapshot : null;
    if (snapshot?.isMainFrame !== true) continue;
    if (typeof snapshot.frameId !== 'string' || typeof snapshot.pageId !== 'string') { frames.clear(); invalidate(); continue; }
    const key = JSON.stringify([snapshot.pageId, snapshot.frameId]);
    let url; try { url = new URL(snapshot.frameUrl); } catch { frames.delete(key); invalidate(); continue; }
    // Skipped snapshots still occupy reference ordinals. Drop this frame's
    // history so a later reference cannot accidentally target an older page.
    if (url.origin !== 'http://127.0.0.1:5175' || url.pathname !== '/') { frames.delete(key); invalidate(); continue; }
    facts.traceMainFrameSnapshots++;
    const history = frames.get(key) ?? [], nodes = [];
    let complete = true;
    const empty = () => Array(9).fill(0);
    const visit = (node, depth = 0) => {
      if (++visited > 100000 || depth > 256) { complete = false; return empty(); }
      if (Array.isArray(node) && node.length === 1 && Array.isArray(node[0])) {
        const [ago, index] = node[0];
        const prior = node[0].length === 2 && Number.isSafeInteger(ago) && ago >= 0 && Number.isSafeInteger(index) && index >= 0
          ? (ago === 0 ? nodes : history[history.length - ago])?.[index] : null;
        if (!prior) { complete = false; return empty(); }
        if (!prior.complete) complete = false;
        return prior.counts;
      }
      const counts = empty();
      if (typeof node === 'string') { nodes.push({ counts, complete }); return counts; }
      if (!Array.isArray(node) || typeof node[0] !== 'string' || (node.length > 1
        && (!node[1] || typeof node[1] !== 'object' || Array.isArray(node[1])
          || Object.values(node[1]).some(value => typeof value !== 'string')))) { complete = false; return counts; }
      const attrs = node[1] ?? {}, screen = TRACE_SCREENS.indexOf(attrs['data-testid']);
      if (screen >= 0) counts[screen]++;
      if (node[0].toUpperCase() === 'DIV' && attrs.id === 'root') counts[8]++;
      for (const child of node.slice(2)) {
        const childCounts = visit(child, depth + 1);
        for (let n = 0; n < counts.length; n++) counts[n] += childCounts[n];
        if (visited > 100000 || counts.some(n => n > 1000000)) { complete = false; break; }
      }
      nodes.push({ counts, complete }); return counts;
    };
    const counts = visit(snapshot.html); history.push(nodes); frames.set(key, history);
    facts.traceSnapshotComplete = complete ? 1 : 0;
    for (const name of ['traceScreenMask', 'traceLandingNodes', 'traceAppRootNodes']) delete facts[name];
    if (complete) {
      facts.traceScreenMask = counts.slice(0, 8).reduce((mask, count, index) => mask + (count > 0 ? 2 ** index : 0), 0);
      facts.traceLandingNodes = counts[0]; facts.traceAppRootNodes = counts[8];
    }
    if (visited > 100000) break;
  }
  return facts;
}
const DIAGNOSTIC_CODES = Object.freeze(['COMMAND_FAILED', 'VITEST_ASSERTION', 'VITEST_RUNTIME', 'REPORT_MISSING', 'NODE_TEST_FAILURE',
  'TEST_TIMEOUT', 'ASSERTION_ERROR', 'TYPE_ERROR', 'REFERENCE_ERROR', 'MODULE_NOT_FOUND', 'OUT_OF_MEMORY', 'COVERAGE_LINES',
  'RESOURCE_FREE_SPACE', 'RESOURCE_OWNED_CAP', 'RESOURCE_CGROUP_DRIFT', 'RESOURCE_CORE_LIMIT', 'GUARD_IO_ENOENT', 'GUARD_IO_ENOTDIR',
  'GUARD_IO_EACCES', 'GUARD_REFUSED', 'COMMAND_TIMEOUT', 'OUTPUT_LIMIT', 'COMMAND_SPAWN_FAILED', 'RESULT_INVALID',
  'SOURCE_DRIFT', 'PROCESS_SIGTERM', 'PROCESS_SIGKILL', 'PROCESS_SIGABRT', 'PROCESS_SIGSEGV', 'RESOURCE_CORE_PATTERN', 'RESOURCE_HOST_GROWTH', 'REPORT_LIMIT',
  'BROWSER_LAUNCH', 'BROWSER_DEPENDENCIES', 'BROWSER_SANDBOX', 'BROWSER_CRASHPAD', 'BROWSER_EXECUTION',
  'BROWSER_CONTEXT', 'BROWSER_PAGE', 'PAGE_NAVIGATION', 'LOCATOR_ACTION', 'ASSERTION_VISIBLE', 'FIXTURE_SETUP', 'FIXTURE_TEARDOWN',
  'TRACE_UNAVAILABLE', 'JS_TYPE_ERROR', 'JS_REFERENCE_ERROR', 'JS_SYNTAX_ERROR', 'JS_RANGE_ERROR',
  'REACT_UPDATE_DEPTH', 'REACT_UNSTABLE_SNAPSHOT', 'JS_STACK_OVERFLOW', 'MODULE_EXPORT_MISSING', 'LOCATOR_NOT_FOUND', 'LOCATOR_HIDDEN',
  'SELECTOR_STRICT', 'SELECTOR_INVALID', 'EXPECT_LOCATOR_REQUIRED', 'BROWSER_CLOSED', 'CONTEXT_DESTROYED', 'PROTOCOL_ERROR', 'BROWSER_RENDERER_CRASH']);
export function guardFailureCode(error) {
  if (['RESOURCE_FREE_SPACE', 'RESOURCE_OWNED_CAP', 'RESOURCE_CGROUP_DRIFT', 'RESOURCE_CORE_LIMIT', 'RESOURCE_CORE_PATTERN', 'RESOURCE_HOST_GROWTH', 'REPORT_LIMIT', 'SOURCE_DRIFT'].includes(error?.code)) return error.code;
  if (['ENOENT', 'ENOTDIR', 'EACCES'].includes(error?.code)) return `GUARD_IO_${error.code}`;
  return error?.message === 'PROJECT_CI_RESULT_INVALID' ? 'RESULT_INVALID' : 'GUARD_REFUSED';
}

const PG16_PUBLIC_LIMITS=Object.freeze({pg16Operation:4,pg16Step:30,pg16ErrorCodeOrdinal:21,pg16ErrorNameOrdinal:5,
 pg16ErrorMatcherOrdinal:8,pg16RunnerErrors:10000,pg16HookErrors:10000,pg16FailedTests:10000,pg16RootRemoved:1,pg16ProcessReleased:1});
export function pg16FailureMetrics(output){
  if(typeof output!=='string'||Buffer.byteLength(output)>1024**2)return{};
  const lines=output.split(/\r?\n/).filter(l=>l.startsWith('PERMISSION_PG16_FAILURE_FACTS '));if(lines.length!==1)return{};
  try{const v=JSON.parse(lines[0].slice('PERMISSION_PG16_FAILURE_FACTS '.length)),limits={operation:4,step:30,errorCodeOrdinal:21,
    errorNameOrdinal:5,errorMatcherOrdinal:8,runnerErrors:10000,hookErrors:10000,failedTests:10000};
    if(!v||Object.keys(v).sort(compareDefaultOrder).join(',')!==[...Object.keys(limits),'rootRemoved','processReleased'].sort(compareDefaultOrder).join(',')
      ||!Object.entries(limits).every(([k,max])=>Number.isInteger(v[k])&&v[k]>=0&&v[k]<=max)
      ||typeof v.rootRemoved!=='boolean'||typeof v.processReleased!=='boolean')return{};
    return{...Object.fromEntries(Object.keys(limits).map(k=>['pg16'+k[0].toUpperCase()+k.slice(1),v[k]])),
      pg16RootRemoved:Number(v.rootRemoved),pg16ProcessReleased:Number(v.processReleased)};
  }catch{return{};}
}
const WATCH_TEST_FILE = 'ui-audit/watch.test.mjs';
// Finite facts the Vite watcher test prints about its own failure.
function watchControlMetrics(lines) {
  const metrics = {};
  const watchFields = {stage:['uiWatchStageOrdinal',7],failureStage:['uiWatchFailureStageOrdinal',7],httpStatus:['uiWatchHTTPStatus',599],
    generatedWatchCount:['uiWatchGeneratedWatchCount',1000000],appSourceWatched:['uiWatchAppSourceWatched',1],watchedPathCount:['uiWatchWatchedPathCount',1000000],
    closed:['uiWatchClosed',1],exitOrdinal:['uiWatchExitOrdinal',5],exitCode:['uiWatchExitCode',255],timeoutOrdinal:['uiWatchTimeoutOrdinal',3]};
  for (const line of lines) {
    if (line.length > 2048) continue;
    const match = /^\s*(?:#\s*)?PROJECT_UI_WATCH_CONTROL (\{[^\r\n]+\})\s*$/.exec(line);
    if (!match) continue;
    let control; try { control = JSON.parse(match[1]); } catch { continue; }
    if (control?.version !== 1 || Array.isArray(control)) continue;
    for (const [field,[key,max]] of Object.entries(watchFields)) if (integer(control[field]) && control[field] <= max) metrics[key] = control[field];
  }
  return metrics;
}

export function privateDiagnostics(output, report, expectedFiles = [], root = '', outputComplete = true) {
  // TAP comments and YAML bodies can contain passing negative-control fixtures.
  // Never run the generic error-signature scanner over a Node TAP report.
  const node = !report && nodeTapFailureDiagnostics(output, expectedFiles, root);
  // Only a proven failure of the watcher test may add that test's own facts.
  if (node && nodeFailureFiles.get(node)?.has(WATCH_TEST_FILE)) Object.assign(node.metrics, watchControlMetrics(output.split(/\r\n|\r|\n/)));
  if (node) return node;
  const codes = ['COMMAND_FAILED'];
  const metrics = {};
  Object.assign(metrics,pg16FailureMetrics(output));
  Object.assign(metrics,edgeProbeFailureMetrics(output));
  for (const [key, value] of Object.entries(report ?? {})) if (['numTotalTests', 'numPassedTests', 'numFailedTests', 'numPendingTests', 'numRuntimeErrorTestSuites'].includes(key) && integer(value)) metrics[key] = value;
  if (!report) codes.push('REPORT_MISSING');
  if (metrics.numFailedTests > 0) codes.push('VITEST_ASSERTION');
  if (metrics.numRuntimeErrorTestSuites > 0) codes.push('VITEST_RUNTIME');
  const messages = [output];
  const smokeFailedFiles = [], suites = Array.isArray(report?.suites) ? report.suites : [];
  const queue = suites.slice(0, 10000), cases = new Map();
  let reportComplete = Array.isArray(report?.suites) && suites.length <= 10000, selected = null, interrupted = null;
  for (let n = 0; queue.length && n < 10000; n++) {
    const suite = queue.shift();
    if (Array.isArray(suite?.suites)) {
      const room = 10000 - queue.length;
      if (suite.suites.length > room) reportComplete = false;
      queue.push(...suite.suites.slice(0, room));
    }
    for (const spec of Array.isArray(suite?.specs) ? suite.specs : []) for (const test of Array.isArray(spec.tests) ? spec.tests : []) {
      const results = Array.isArray(test.results) ? test.results : [], last = results.at(-1);
      const digest = smokeCaseDigest(spec, test);
      if (digest) cases.set(digest, Math.min(2, (cases.get(digest) ?? 0) + 1));
      const file = typeof spec.file === 'string' ? `tests/smoke/${spec.file}` : '';
      const known = expectedFiles.includes(file) && /^tests\/smoke\/[A-Za-z0-9_./-]+\.(?:ts|mjs)$/.test(file);
      if (known && ['failed', 'timedOut', 'interrupted'].includes(last?.status)) {
        const entry = {spec, test, result:last, digest};
        if (last.status === 'interrupted') interrupted ??= entry;
        else selected ??= entry;
      }
      const failed = results.filter(r => ['failed', 'timedOut', 'interrupted'].includes(r.status));
      if (!failed.length) continue;
      if (known) smokeFailedFiles.push(file);
      for (const result of failed) for (const error of [result.error, ...(Array.isArray(result.errors) ? result.errors : [])])
        for (const value of [error?.message, error?.stack]) if (typeof value === 'string') messages.push(value);
    }
  }
  if (queue.length) reportComplete = false;
  if (!selected && reportComplete) selected = interrupted;
  if (selected) {
    const {spec, test, result} = selected;
    if (integer(test.timeout) && test.timeout <= 480000) metrics.smokeConfiguredTimeoutMs = test.timeout;
    if (integer(result.duration) && result.duration <= 480000) metrics.smokeResultDurationMs = result.duration;
    metrics.smokeResultStatusOrdinal = ['failed', 'timedOut', 'interrupted'].indexOf(result.status) + 1;
    if (integer(spec.line) && spec.line > 0 && spec.line <= 1000000) metrics.smokeTestLine = spec.line;
    if (PROJECTS.includes(test.projectName)) metrics.smokeFailureProjectOrdinal = PROJECTS.indexOf(test.projectName) + 1;
    const first = Array.isArray(result.errors) && result.errors.length ? result.errors[0] : result.error;
    const frames = smokeStackLocations(result.error?.stack, expectedFiles, root);
    const location = smokeErrorLocation(first?.location, expectedFiles, root)
      ?? smokeErrorLocation(result.errorLocation, expectedFiles, root) ?? frames[0];
    if (location) {
      metrics.smokeFailureLine = location.line; metrics.smokeFailureColumn = location.column;
      metrics.smokeStepSourceOrdinal = SMOKE_STEP_FILES.indexOf(location.file) + 1;
    }
    const helper = location?.file === 'tests/smoke/helpers.ts' ? location : frames.find(f => f.file === 'tests/smoke/helpers.ts');
    if (helper) metrics.smokeHelperLine = helper.line;
  }
  for (const [name, key] of Object.entries({expected:'smokeExpected',unexpected:'smokeUnexpected',skipped:'smokeSkipped',flaky:'smokeFlaky'}))
    if (integer(report?.stats?.[name])) metrics[key] = report.stats[name];
  for (const file of report?.testResults ?? []) if (file.status === 'failed') {
    for (const value of [file.message, file.failureMessage]) if (typeof value === 'string') messages.push(value);
    for (const assertion of file.assertionResults ?? []) if (assertion.status === 'failed') {
      for (const value of assertion.failureMessages ?? []) if (typeof value === 'string') messages.push(value);
    }
  }
  const rawPrivateText = stripVTControlCharacters(messages.join('\n'));
  // CDP payloads contain injected source code and arbitrary page data. Their
  // strings are not evidence of TypeError, timeout or assertion failures.
  const protocolLine = /^[^\r\n{]*\bpw:protocol\b[^\r\n{]{0,64}\b(?:SEND|RECV)\b/;
  const rawLines = rawPrivateText.split(/\r\n|\r|\n/);
  const privateText = rawLines.filter(line => !protocolLine.test(line)).join('\n');
  Object.assign(metrics, watchControlMetrics(rawLines));
  Object.assign(metrics, browserRuntimeControlFacts(rawPrivateText));
  Object.assign(metrics, browserNativeFatalFacts(privateText));
  // Only the output stream defines terminal record/crash ordering. Report text
  // stays in rawLines for the existing codes and crash facts, never for matching.
  const outputLines = stripVTControlCharacters(output).split(/\r\n|\r|\n/);
  const terminal = outputComplete === true && reportComplete && selected && cases.get(selected.digest) === 1
    ? smokeTerminalRecord(outputLines, selected.digest, selected.result) : null;
  if (terminal?.record.step) for (const [field, key] of Object.entries({categoryOrdinal:'smokeStepCategoryOrdinal',
    apiOrdinal:'smokeStepApiOrdinal', locatorOrdinal:'smokeStepLocatorOrdinal', durationMs:'smokeStepDurationMs'})) {
    const value = terminal.record.step[field];
    if (integer(value) && (field === 'durationMs' || value > 0)) metrics[key] = value;
  }
  let firstCrashIndex = -1;
  for (const [lineIndex,line] of rawLines.entries()) {
    const signal = /^[^\r\n{]*\bpw:browser\b[^\r\n]{0,160}Received signal (4|5|6|11)\b/.exec(line);
    if (signal) { metrics.browserCrashSignal = Number(signal[1]); if (firstCrashIndex < 0) firstCrashIndex = lineIndex; }
    if (line.length > 4096 || !/^[^\r\n{]*\bpw:protocol\b[^\r\n{]{0,64}\bRECV[^\r\n{]{0,16}\{/.test(line)) continue;
    // debug's colored formatter appends a finite duration after JSON. This is
    // outside the protocol object; do not accept any other trailing text.
    const payload = line.slice(line.indexOf('{')).replace(/\s+\+[0-9]+(?:\.[0-9]+)?(?:ms|s|m|h)\s*$/, '');
    let event; try { event = JSON.parse(payload); } catch { continue; }
    if (event?.method === 'Inspector.targetCrashed') { metrics.browserInspectorCrashObserved = 1; if (firstCrashIndex < 0) firstCrashIndex = lineIndex; }
    if (event?.method === 'Target.targetCrashed') {
      metrics.browserTargetCrashObserved = 1;
      if (firstCrashIndex < 0) firstCrashIndex = lineIndex;
      const ordinal = ['crashed','killed','abnormal','oom'].indexOf(event.params?.status) + 1;
      if (ordinal) metrics.browserTargetCrashStatusOrdinal = ordinal;
      if (Number.isSafeInteger(event.params?.errorCode) && event.params.errorCode >= 0 && event.params.errorCode <= 65535)
        metrics.browserTargetCrashErrorCode = event.params.errorCode;
    }
  }
  const outputCrashIndex = terminal ? smokeOutputCrashIndex(outputLines) : -1;
  if (terminal && outputCrashIndex >= 0) metrics.browserCrashBeforeFailedStep = outputCrashIndex < terminal.index ? 1 : 0;
  if (metrics.browserInspectorCrashObserved || metrics.browserTargetCrashObserved || metrics.browserCrashSignal
    || /^[^\r\n{]*\bpw:api\b[^\r\n]{0,160}Page crashed/im.test(privateText)) codes.push('BROWSER_RENDERER_CRASH');
  for (const [code, pattern] of Object.entries({ TEST_TIMEOUT: /timed\s*out|test timeout|timeout\s+(?:of|(?:[0-9]+(?:ms)?\s+)?exceeded)|^Timeout:\s*[0-9]+ms/im,
    ASSERTION_ERROR: /AssertionError|expected .{0,100} to /i, TYPE_ERROR: /TypeError/, REFERENCE_ERROR: /ReferenceError/,
    MODULE_NOT_FOUND: /ERR_MODULE_NOT_FOUND|MODULE_NOT_FOUND|cannot find (?:module|package)/i,
    OUT_OF_MEMORY: /heap out of memory|allocation failed|SIGKILL/i, COVERAGE_LINES: /ERROR: Coverage for lines/i,
    BROWSER_LAUNCH: /browserType\.launch|browser has been closed|Target crashed|signal=SIGTRAP/i,
    BROWSER_DEPENDENCIES: /Host system is missing dependencies|error while loading shared libraries/i,
    BROWSER_SANDBOX: /No usable sandbox|Running as root without --no-sandbox|Failed to move to new namespace/i,
    BROWSER_CRASHPAD: /chrome_crashpad_handler: --database is required|FATAL:.*crashpad/i,
    BROWSER_EXECUTION: /Illegal instruction|signal=SIGILL|Exec format error|cannot execute binary/i,
    BROWSER_CONTEXT: /\bbrowser\.newContext:/,
    BROWSER_PAGE: /\bbrowserContext\.newPage:/,
    PAGE_NAVIGATION: /\bpage\.(?:goto|reload|waitForURL):/,
    LOCATOR_ACTION: /\blocator\.(?:click|fill|press|check|waitFor):/,
    ASSERTION_VISIBLE: /expect\([^\r\n]*\)\.(?:toBeVisible|toBeHidden)/,
    LOCATOR_NOT_FOUND: /element\(s\) not found|locator resolved to 0 elements/i,
    LOCATOR_HIDDEN: /Received:\s*hidden|locator resolved to hidden/i,
    SELECTOR_STRICT: /strict mode violation|resolved to [2-9][0-9]* elements/i,
    SELECTOR_INVALID: /Invalid selector|is not a valid selector|Unexpected token[^\r\n]{0,80}(?:selector|parsing)/i,
    EXPECT_LOCATOR_REQUIRED: /can be only used with Locator object|expected[^\r\n]{0,80}Locator|Property ['"]toBeVisible['"] not found/i,
    BROWSER_CLOSED: /Target page, context or browser has been closed|Target closed|Browser closed|Connection closed/i,
    CONTEXT_DESTROYED: /Execution context was destroyed|Cannot find context with specified id/i,
    PROTOCOL_ERROR: /Protocol error|Target crashed/i,
    FIXTURE_SETUP: /while setting up "[^\r\n"]{1,100}"/i,
    FIXTURE_TEARDOWN: /while tearing down "[^\r\n"]{1,100}"/i })) {
    if (pattern.test(privateText)) codes.push(code);
  }
  const failedFiles = (report?.testResults ?? []).filter(file => file.status === 'failed').map(file => {
    const path = typeof file.name === 'string' ? file.name.replaceAll('\\', '/').replace(root.replaceAll('\\', '/') + '/', '') : '';
    return expectedFiles.includes(path) && /^(?:src|tests)\/[A-Za-z0-9_./-]+\.(?:ts|tsx|mjs)$/.test(path) ? path : null;
  }).filter(Boolean);
  failedFiles.push(...smokeFailedFiles.filter(file => !failedFiles.includes(file)));
  failedFiles.splice(32);
  const architecture = (report?.testResults ?? []).find(file => file.name?.replaceAll('\\', '/') === root.replaceAll('\\', '/') + '/src/architectureBoundaries.test.ts');
  if (failedFiles.includes('src/architectureBoundaries.test.ts') && Array.isArray(architecture?.assertionResults)) {
    const index = architecture.assertionResults.findIndex(item => item.status === 'failed');
    if (index >= 0 && index < 5) metrics.architectureAssertion = index + 1;
  }
  return { codes, metrics, failedFiles };
}
export function browserNativeFatalFacts(text) {
  const facts={};let remaining=0,mask=0;
  const reasons=[/check failed/i,/out of memory|allocation failed/i,/reserve.*(?:virtual|address)|address space/i,
    /pthread|thread.*creat/i,/shared.memory|shm_open|memfd/i,/permission denied|operation not permitted/i,
    /too many open files/i,/no space left on device/i,/illegal instruction/i,/seccomp|bad system call/i,
    /stack overflow|stack.*exhaust/i,/mmap|mprotect/i];
  for(const line of text.split(/\r\n|\r|\n/)) {
    const tail=/^[^\r\n{]*\bpw:browser\b[^\r\n{]{0,160}\[err\]\s*(.*)$/.exec(line)?.[1];
    if(tail===undefined)continue;
    const header=/^\[[0-9:./]+:FATAL:([A-Za-z0-9_./-]+?)(?::([0-9]+)|\(([0-9]+)\))\]/.exec(tail)
      ?? /^# Fatal error in ([A-Za-z0-9_./-]*), line ([0-9]+)\b/.exec(tail);
    if(header) {
      facts.browserNativeFatalObserved=1;remaining=8;
      delete facts.browserNativeFatalSourceOrdinal;delete facts.browserNativeFatalLine;
      const ordinal=NATIVE_FATAL_FILES.indexOf(header[1].split('/').at(-1))+1,location=Number(header[2]??header[3]);
      if(ordinal)facts.browserNativeFatalSourceOrdinal=ordinal;
      if(Number.isSafeInteger(location)&&location>0&&location<=1000000)facts.browserNativeFatalLine=location;
    }
    if(remaining>0) {reasons.forEach((pattern,index)=>{if(pattern.test(tail))mask|=2**index;});remaining--;}
  }
  if(facts.browserNativeFatalObserved)facts.browserNativeFatalReasonMask=mask;
  return facts;
}
export function browserRuntimeControlFacts(text) {
  const prefix = 'PROJECT_BROWSER_RUNTIME_CONTROL ';
  const all = text.split(/\r\n|\r|\n/);
  const progress = all.filter(line => line.startsWith('PROJECT_BROWSER_RUNTIME_STAGE '));
  if (progress.length > 9 || progress.some((line,index) => line !== 'PROJECT_BROWSER_RUNTIME_STAGE '+(index+1))) return {};
  const crash = all.filter(line => line.startsWith('PROJECT_BROWSER_RUNTIME_CRASH '));
  if (crash.length > 1 || crash.some(line => line !== 'PROJECT_BROWSER_RUNTIME_CRASH 1')) return {};
  const failure = all.filter(line => line.startsWith('PROJECT_BROWSER_RUNTIME_FAILURE '));
  if (failure.length > 1 || failure.some(line => !/^PROJECT_BROWSER_RUNTIME_FAILURE [1-4]$/.test(line))) return {};
  const targets = all.filter(line => line.startsWith('PROJECT_BROWSER_RUNTIME_TARGET_CRASH '));
  if (targets.length > 1) return {};
  const target = targets.length ? /^PROJECT_BROWSER_RUNTIME_TARGET_CRASH ([0-4]) ([0-9]{1,5})$/.exec(targets[0]) : null;
  if (targets.length && (!target || Number(target[2]) > 65535)) return {};
  const partial = progress.length ? {browserProbeStageOrdinal:progress.length} : {};
  if (target) { partial.browserProbeTargetStatusOrdinal=Number(target[1]); partial.browserProbeTargetErrorCode=Number(target[2]); }
  if (crash.length) partial.browserProbeCrashed = 1;
  if (failure.length) partial.browserProbeFailureNameOrdinal = Number(failure[0].at(-1));
  const lines = all.filter(line => line.startsWith(prefix));
  if (!lines.length) return partial;
  if (lines.length !== 1 || lines[0].length > 512) return {};
  let value; try { value = JSON.parse(lines[0].slice(prefix.length)); } catch { return {}; }
  if (!value || Object.keys(value).sort(compareDefaultOrder).join(',') !== 'cleanup,complete,crashed,schemaVersion,stage'
    || value.schemaVersion !== 'pos-browser-runtime-control-v1' || !Number.isInteger(value.stage) || value.stage < 1 || value.stage > 9
    || [value.complete,value.crashed,value.cleanup].some(n => n !== 0 && n !== 1)
    || (value.complete === 1 && (value.stage !== 9 || value.crashed !== 0 || failure.length)) || (value.stage === 9 && value.complete !== 1)
    || (progress.length && progress.length !== value.stage) || (crash.length && value.crashed !== 1)) return {};
  return {...partial,browserProbeStageOrdinal:value.stage,browserProbeCrashed:value.crashed,browserProbeComplete:value.complete,browserProbeCleanup:value.cleanup};
}
const sameSet = (a, b) => a.length === b.length && new Set(a).size === a.length
  && [...a].sort(compareDefaultOrder).every((value, index) => value === [...b].sort(compareDefaultOrder)[index]);

export function sourceBinding(env, event, actualSHA, actualParents) {
  // A finite ordinal diagnoses admission failures without exposing event data.
  const deny = ordinal => { const error = new Error('PROJECT_CI_RESULT_INVALID'); error.bindingGuard = ordinal; throw error; };
  const hex = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
  if (env.GITHUB_REPOSITORY !== PROJECT_REPOSITORY || env.GITHUB_REPOSITORY_ID !== String(PROJECT_REPOSITORY_ID)
    || event.repository?.id !== PROJECT_REPOSITORY_ID || !hex(actualSHA) || actualSHA !== env.GITHUB_SHA
    || !hex(env.GITHUB_WORKFLOW_SHA) || !/^[1-9][0-9]*$/.test(env.GITHUB_RUN_ID ?? '')
    || !/^[1-9][0-9]*$/.test(env.GITHUB_RUN_ATTEMPT ?? '')) deny(1);
  let prHeadSHA = null;
  if (env.GITHUB_EVENT_NAME === 'push') {
    if (event.after !== actualSHA || event.repository?.full_name !== PROJECT_REPOSITORY) deny(2);
  } else if (env.GITHUB_EVENT_NAME === 'pull_request') {
    prHeadSHA = event.pull_request?.head?.sha;
    if (!hex(prHeadSHA)) deny(3);
    // Webhook merge_commit_sha can be stale when GitHub creates the tested
    // merge ref. Bind the actual Git object to this event's base and head.
    const base = event.pull_request?.base?.sha;
    if (!hex(base) || base === prHeadSHA || actualSHA === prHeadSHA || actualSHA === base
      || !Array.isArray(actualParents) || actualParents.length !== 2
      || actualParents[0] !== base || actualParents[1] !== prHeadSHA) deny(4);
    if (event.repository?.full_name !== PROJECT_REPOSITORY) deny(5);
  } else deny(6);
  return { repository: PROJECT_REPOSITORY, repositoryID: PROJECT_REPOSITORY_ID, event: env.GITHUB_EVENT_NAME,
    sourceSHA: actualSHA, prHeadSHA, workflowSHA: env.GITHUB_WORKFLOW_SHA,
    runId: env.GITHUB_RUN_ID, attempt: Number(env.GITHUB_RUN_ATTEMPT) };
}

export function vitestCounts(report, expectedFiles, root, backendOnly = []) {
  if (!Array.isArray(report.testResults) || !report.testResults.length || !Array.isArray(expectedFiles)) reject();
  const names = report.testResults.map(file => {
    const prefix = root.replaceAll('\\', '/') + '/';
    const name = file.name?.replaceAll('\\', '/');
    if (!name?.startsWith(prefix)) reject();
    return name.slice(prefix.length);
  });
  if (!sameSet(names, expectedFiles)) reject();
  const deferred = backendOnly.map(item => item.file + '\0' + item.fullName);
  if (new Set(deferred).size !== deferred.length || backendOnly.some(item => !expectedFiles.includes(item.file) || typeof item.fullName !== 'string')) reject();
  const tests = report.testResults.flatMap((file, index) => {
    if (!Array.isArray(file.assertionResults) || !file.assertionResults.length) reject();
    return file.assertionResults.map(test => ({ ...test, sourceFile: names[index] }));
  });
  const result = { discovered: tests.length, run: 0, pass: 0, fail: 0, skip: 0, manualDeferred: 0 };
  const seen = [];
  for (const test of tests) {
    const identity = test.sourceFile + '\0' + test.fullName;
    if (deferred.includes(identity)) {
      if (!['pending', 'skipped'].includes(test.status)) reject();
      seen.push(identity); result.skip++; result.manualDeferred++; continue;
    }
    result.run++;
    if (test.status === 'passed') result.pass++;
    else if (test.status === 'failed') result.fail++;
    else if (['pending', 'skipped', 'todo'].includes(test.status)) result.skip++;
    else reject();
  }
  if (!sameSet(seen, deferred) || report.numTotalTests !== result.discovered || report.numPassedTests !== result.pass
    || report.numFailedTests !== result.fail || (report.numPendingTests ?? 0) !== result.skip || (report.numTodoTests ?? 0) !== 0
    || (report.numRuntimeErrorTestSuites ?? 0) !== 0 || result.skip !== deferred.length || !result.run
    || report.testResults.some(file => file.status !== 'passed') || report.success !== true || result.fail) reject();
  return result;
}

export function nodeCounts(tap) {
  const value = key => {
    const matches = [...tap.matchAll(new RegExp('^# ' + key + ' ([0-9]+)\\r?$', 'gm'))];
    if (!matches.length) reject();
    return Number(matches.at(-1)[1]);
  };
  const result = { run: value('tests'), pass: value('pass'), fail: value('fail'), skip: value('skipped') };
  if (!result.run || result.pass !== result.run || result.fail || result.skip || value('cancelled') || value('todo')) reject();
  return result;
}

export function smokeCases(report, projects = PROJECTS) {
  const cases = [];
  function visit(suite) {
    for (const spec of suite.specs ?? []) for (const test of spec.tests ?? []) {
      const key = `${test.projectName}|${spec.file}|${spec.line}|${spec.title}`;
      cases.push({ key, project: test.projectName, test });
    }
    for (const child of suite.suites ?? []) visit(child);
  }
  if (!Array.isArray(report.suites) || (report.errors?.length ?? 0)) reject();
  for (const suite of report.suites) visit(suite);
  if (!cases.length || new Set(cases.map(item => item.key)).size !== cases.length
    || !sameSet([...new Set(cases.map(item => item.project))], projects)) reject();
  return cases;
}

export function smokePreflightCounts(report, discovery) {
  const key = 'desktop|pos-cafe.spec.ts|119|POS mock flow keeps primary actions visible on landscape viewports';
  const expected = smokeCases(discovery).filter(item => item.key === key), actual = smokeCases(report, ['desktop']);
  if (expected.length !== 1 || actual.length !== 1 || actual[0].key !== key) reject();
  const test = actual[0].test;
  if (test.expectedStatus !== 'passed' || test.status !== 'expected' || test.results?.length !== 1
    || test.results[0].status !== 'passed' || (test.results[0].retry ?? 0) !== 0 || test.results[0].error || (test.results[0].errors?.length ?? 0)
    || report.stats?.expected !== 1 || report.stats?.unexpected !== 0 || report.stats?.skipped !== 0 || report.stats?.flaky !== 0) reject();
  return {run:1,pass:1,fail:0,skip:0};
}

export function smokeCounts(report, discovery, allowedSkips) {
  const actual = smokeCases(report), expected = smokeCases(discovery);
  if (!sameSet(actual.map(item => item.key), expected.map(item => item.key))) reject();
  const result = { run: actual.length, pass: 0, fail: 0, skip: 0 }, skipped = [];
  for (const { key, test } of actual) {
    if (!Array.isArray(test.results) || test.results.length !== 1 || (test.results[0].retry ?? 0) !== 0) reject();
    const status = test.results[0].status;
    if (status === 'skipped') { result.skip++; skipped.push(key); }
    else if (status === 'passed' && test.expectedStatus === 'passed' && test.status === 'expected'
      && !(test.results[0].errors?.length)) result.pass++;
    else { result.fail++; }
  }
  if (!sameSet(skipped, allowedSkips) || result.fail || !result.pass
    || report.stats?.expected !== result.pass || report.stats?.skipped !== result.skip
    || report.stats?.unexpected !== 0 || report.stats?.flaky !== 0) reject();
  return result;
}

export function uiCounts(output, findings, config) {
  if (!Array.isArray(findings) || !Array.isArray(config.states) || !config.states.length
    || !Array.isArray(config.viewports) || !config.viewports.length || !output.includes('no new UI anomalies')
    || output.includes('SETUP-FAIL')) reject();
  // Match the runner's one completion line for every concrete target/viewport.
  for (const target of config.states) for (const viewport of config.viewports) {
    const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp('^\\s*ok\\s+' + escape(viewport.name) + '\\s+' + escape(target.name) + '\\s+', 'gm');
    if ([...output.matchAll(pattern)].length !== 1) reject();
  }
  if (findings.some(item => !item.known)) reject();
  return { run: config.states.length * config.viewports.length, pass: config.states.length * config.viewports.length,
    fail: 0, skip: 0, acceptedFindings: findings.length };
}

// Failure-only facts of the full UI audit matrix. Ordinals index the committed
// config and stage list; finding text, selectors and error text stay private.
const UI_AUDIT_STAGES = Object.freeze(['server-start', 'browser-start', 'matrix', 'context', 'detector-install', 'navigation', 'steps',
  'settle-fonts', 'detector', 'annotation', 'screenshot', 'context-cleanup', 'cleanup', 'source-validation', 'interrupted']);
const UI_AUDIT_PUBLIC_LIMITS = Object.freeze({ uiAuditCompletedPairs: 10000, uiAuditSetupFailures: 10000, uiAuditNewFindingPairs: 10000,
  uiAuditFailedViewportOrdinal: 16, uiAuditFailedStateOrdinal: 1000, uiAuditFailedStageOrdinal: UI_AUDIT_STAGES.length });
export function uiAuditFailureMetrics(output, config) {
  const ordinal = (items, name) => items.findIndex(item => item.name === name) + 1;
  const metrics = { uiAuditCompletedPairs: 0, uiAuditSetupFailures: 0, uiAuditNewFindingPairs: 0 };
  let first = null;
  for (const line of output.split(/\r?\n/)) {
    const pair = /^( ok |FAIL) {2}(\S+) +(\S+) +[0-9]+ finding\(s\), [0-9]+ new/.exec(line);
    const setup = /^SETUP-FAIL (\S+) +(\S+) +([a-z-]+):/.exec(line);
    if (pair?.[1] === ' ok ') metrics.uiAuditCompletedPairs++;
    else if (pair) { metrics.uiAuditNewFindingPairs++; first ??= { viewport: pair[2], state: pair[3] }; }
    else if (setup) { metrics.uiAuditSetupFailures++; first ??= { viewport: setup[1], state: setup[2], stage: setup[3] }; }
  }
  if (first) {
    metrics.uiAuditFailedViewportOrdinal = ordinal(config.viewports, first.viewport);
    metrics.uiAuditFailedStateOrdinal = ordinal(config.states, first.state);
    if (first.stage) metrics.uiAuditFailedStageOrdinal = UI_AUDIT_STAGES.indexOf(first.stage) + 1;
  }
  return metrics;
}

const nodeDiagnosticAllowed = (id, diagnostic) => [...nodeFailureFiles.get(diagnostic) ?? []].some(path => nodeTestPhase(path) === id);
function publicDiagnosticControls(value,binding,fingerprints){
  const states=['failed','timedOut','interrupted','runner-error','metadata-absent','wrapper-failure','transport-refusal'];
  if(!value||value.sourceSHA!==binding.sourceSHA||value.lockSHA!==fingerprints.lock||value.run!==7||value.pass!==7
    ||value.fullPipeline!==true||value.mutationChecks!==20||JSON.stringify(value.states)!==JSON.stringify(states))reject();
  return{sourceSHA:value.sourceSHA,lockSHA:value.lockSHA,run:7,pass:7,fullPipeline:true,mutationChecks:20,states};
}
export function publicSummary(binding, rows, fingerprints, lane = null) {
  const expected = lane === null ? PROJECT_PHASES : projectLanePhases(lane);
  if (binding.repository !== PROJECT_REPOSITORY || binding.repositoryID !== PROJECT_REPOSITORY_ID || !['push', 'pull_request'].includes(binding.event)
    || !/^[a-f0-9]{40}$/.test(binding.sourceSHA) || !/^[a-f0-9]{40}$/.test(binding.workflowSHA)
    || !(binding.prHeadSHA === null || /^[a-f0-9]{40}$/.test(binding.prHeadSHA))
    || !/^[1-9][0-9]*$/.test(binding.runId) || !Number.isSafeInteger(binding.attempt) || binding.attempt < 1) reject();
  if (!rows.length || rows.length > expected.length || rows.some((row, index) => row.id !== expected[index]
    || !['PASS', 'FAIL', 'ERROR'].includes(row.status) || !integer(row.elapsedMs)
    || !(row.exitCode === null || integer(row.exitCode)) || !/^[a-f0-9]{64}$/.test(row.invocationSHA)
    || !(row.reportSHA === null || /^[a-f0-9]{64}$/.test(row.reportSHA)))) reject();
  if (!/^[a-f0-9]{64}$/.test(fingerprints.source) || !/^[a-f0-9]{64}$/.test(fingerprints.lock)) reject();
  const phases = rows.map(({ id, status, elapsedMs, exitCode, counts, invocationSHA, reportSHA, diagnostic, foundation }) => ({ id, status, elapsedMs, exitCode, invocationSHA, reportSHA,
    ...(id === 'unit' && foundation ? {architectureCase: publicArchitectureCase(foundation)} : {}),
    counts: counts ? {...Object.fromEntries(Object.entries(counts).filter(([key, value]) =>
      ['discovered', 'run', 'pass', 'fail', 'skip', 'manualDeferred', 'acceptedFindings', 'detectedFindings', 'positiveControls', 'negativeControls', 'targetControls'].includes(key) && integer(value))),
   ...(id==='runtime-reporters'&&Object.hasOwn(counts,'diagnosticControls')?{diagnosticControls:publicDiagnosticControls(counts.diagnosticControls,binding,fingerprints)}:{}),
   ...(id==='edge-resolution'?{edgeResolution:publicEdgeResolution(counts.edgeResolution,binding.sourceSHA)}:{})} : null,
    diagnostic: diagnostic ? { codes: diagnostic.codes.filter(code => DIAGNOSTIC_CODES.includes(code)
      && (code !== 'NODE_TEST_FAILURE' || nodeDiagnosticAllowed(id, diagnostic))),
      metrics: Object.fromEntries(Object.entries(diagnostic.metrics).filter(([key, value]) =>
        ['numTotalTests', 'numPassedTests', 'numFailedTests', 'numPendingTests', 'numRuntimeErrorTestSuites', 'architectureAssertion', ...Object.keys(EDGE_PROBE_PUBLIC_LIMITS), ...Object.keys(NODE_FAILURE_PUBLIC_LIMITS), ...Object.keys(UI_AUDIT_PUBLIC_LIMITS),
          'pg16Operation','pg16Step','pg16ErrorCodeOrdinal','pg16ErrorNameOrdinal','pg16ErrorMatcherOrdinal',
          'pg16RunnerErrors','pg16HookErrors','pg16FailedTests','pg16RootRemoved','pg16ProcessReleased',
          'minimumObservedFreeBytes', 'initialFreeBytes', 'freeSpaceDecreaseBytes', 'ownedBytesAtCheckpoint', 'coreFileCount', 'coreAllocatedBytes', 'largestOwnedFileBytes', 'kernelCorePipe',
          'uiWatchStageOrdinal', 'uiWatchFailureStageOrdinal', 'uiWatchHTTPStatus', 'uiWatchGeneratedWatchCount', 'uiWatchAppSourceWatched', 'uiWatchWatchedPathCount',
          'uiWatchClosed', 'uiWatchExitOrdinal', 'uiWatchExitCode', 'uiWatchTimeoutOrdinal',
          'smokeTestLine', 'smokeFailureProjectOrdinal', 'smokeHelperLine', 'smokeFailureLine', 'smokeFailureColumn',
          'smokeStepLocatorOrdinal', 'smokeStepCategoryOrdinal', 'smokeStepApiOrdinal', 'smokeStepSourceOrdinal', 'smokeStepDurationMs',
          'traceReadable', 'tracePageErrors', 'traceConsoleErrors', 'traceConsoleWarnings', 'traceHttp4xx', 'traceHttp5xx', 'traceModuleLine', 'traceModuleColumn',
          'traceRefusalOrdinal', 'traceAttachmentCount', 'traceCompressedBytes', 'traceEntryCount', 'traceSelectedCount', 'traceDecodedBytes', 'traceParseLine',
          'traceContextCount', 'traceContextVersion', 'traceVersionMajor', 'traceVersionMinor', 'traceVersionPatch', 'traceBrowserOrdinal',
          'traceToolExitCode', 'traceToolTimedOut', 'traceToolOverflow',
          'traceIOOrdinal',
          'traceHttp2xx', 'traceMainFrameSnapshots', 'traceSnapshotComplete', 'traceScreenMask', 'traceLandingNodes', 'traceAppRootNodes',
          'traceExpectCalls', 'traceExpectTimeoutMs', 'traceExpectLogTimeoutMs', 'traceExpectMatches', 'traceExpectTimedOut',
          'traceExpectReceivedOrdinal', 'traceExpectErrorOrdinal', 'traceExpectDurationMs',
          'smokeConfiguredTimeoutMs', 'smokeResultDurationMs', 'smokeResultStatusOrdinal',
          'browserCrashSignal', 'browserInspectorCrashObserved', 'browserTargetCrashObserved', 'browserTargetCrashStatusOrdinal', 'browserTargetCrashErrorCode', 'browserCrashBeforeFailedStep',
          'browserProbeCommandCompleted', 'browserProbeStageOrdinal', 'browserProbeCrashed', 'browserProbeComplete', 'browserProbeCleanup', 'browserProbeSkippedOrdinal', 'browserProbeCrashSignal',
          'browserProbeFailureNameOrdinal', 'browserProbeTimedOut', 'browserProbeDescendantsRemaining',
          'browserProbeTargetStatusOrdinal', 'browserProbeTargetErrorCode',
          'browserNativeFatalObserved', 'browserNativeFatalSourceOrdinal', 'browserNativeFatalLine', 'browserNativeFatalReasonMask',
          'browserProbeNativeFatalObserved', 'browserProbeNativeFatalSourceOrdinal', 'browserProbeNativeFatalLine', 'browserProbeNativeFatalReasonMask',
          'smokeExpected', 'smokeUnexpected', 'smokeSkipped', 'smokeFlaky', 'smokeProgressIndex', 'smokeProgressTotal',
          'memoryCurrentBytes', 'peakMemoryBytes', 'pidsCurrent', 'peakPids', 'oomEvents', 'oomKills', 'pidsLimitEvents'].includes(key) && integer(value)
          &&(!Object.hasOwn(PG16_PUBLIC_LIMITS,key)||value<=PG16_PUBLIC_LIMITS[key])&&(!Object.hasOwn(EDGE_PROBE_PUBLIC_LIMITS,key)||value<=EDGE_PROBE_PUBLIC_LIMITS[key])
          &&(!Object.hasOwn(NODE_FAILURE_PUBLIC_LIMITS,key)||nodeDiagnosticAllowed(id,diagnostic)&&value>0&&value<=NODE_FAILURE_PUBLIC_LIMITS[key])
          &&(!Object.hasOwn(UI_AUDIT_PUBLIC_LIMITS,key)||id==='ui-audit'&&value<=UI_AUDIT_PUBLIC_LIMITS[key]))),
      failedFiles: diagnostic.failedFiles.filter(path => /^(?:src|tests)\/[A-Za-z0-9_./-]+\.(?:ts|tsx|mjs)$/.test(path)
        || scriptTestPath(path)&&nodeTestPhase(path)===id&&nodeFailureFiles.get(diagnostic)?.has(path)).slice(0, 32) } : null }));
  // A lane is never a complete result; only mergeLaneSummaries emits v2.
  return { schemaVersion: lane === null ? 'pos-cafe-light-ci-v2' : 'pos-cafe-light-ci-lane-v1', ...(lane === null ? {} : { lane }), verificationScope: 'LIGHT_NATIVE_PG16_AND_EDGE_RESOLUTION_ONLY', repository: PROJECT_REPOSITORY, repositoryID: PROJECT_REPOSITORY_ID,
    event: binding.event, sourceSHA: binding.sourceSHA, prHeadSHA: binding.prHeadSHA, workflowSHA: binding.workflowSHA,
    runId: binding.runId, attempt: binding.attempt,
    sourceFingerprint: fingerprints.source, lockSHA: fingerprints.lock,
    overallStatus: phases.length === expected.length && phases.every(row => row.status === 'PASS') ? 'PASS' : 'FAIL',
    runURL: `https://github.com/${PROJECT_REPOSITORY}/actions/runs/${binding.runId}/attempts/${binding.attempt}`, phases };
}

// Rebuild the complete 18-phase result from one summary per lane. Every lane
// must describe the same source, run and attempt; a missing, foreign or failed
// lane can never produce PASS.
const LANE_IDENTITY = ['verificationScope', 'repository', 'repositoryID', 'event', 'sourceSHA', 'prHeadSHA', 'workflowSHA', 'runId', 'attempt',
  'sourceFingerprint', 'lockSHA', 'runURL', 'sourceProfile', 'hp1Execution', 'operatingCapBytes', 'minimumFreeBytes'];
export function mergeLaneSummaries(summaries, binding) {
  const names = Object.keys(PROJECT_LANES);
  if (!Array.isArray(summaries) || summaries.length !== names.length
    || JSON.stringify(summaries.map(item => item?.lane).sort(compareDefaultOrder)) !== JSON.stringify([...names].sort(compareDefaultOrder))) reject();
  const lanes = names.map(name => summaries.find(item => item.lane === name)), first = lanes[0];
  for (const item of lanes) {
    const expected = PROJECT_LANES[item.lane];
    if (item.schemaVersion !== 'pos-cafe-light-ci-lane-v1' || item.repository !== PROJECT_REPOSITORY || item.repositoryID !== PROJECT_REPOSITORY_ID
      || !['PASS', 'FAIL'].includes(item.overallStatus) || typeof item.sourcePreserved !== 'boolean' || !integer(item.peakOwnedBytes)
      || JSON.stringify(item.deferredFeatureGates) !== JSON.stringify(first.deferredFeatureGates)
      || ['event', 'sourceSHA', 'prHeadSHA', 'workflowSHA', 'runId', 'attempt'].some(key => item[key] !== binding[key])
      || LANE_IDENTITY.some(key => item[key] !== first[key])
      || !Array.isArray(item.phases) || !item.phases.length || item.phases.length > expected.length
      || item.phases.some((row, index) => row?.id !== expected[index] || !['PASS', 'FAIL', 'ERROR'].includes(row.status) || !integer(row.elapsedMs))
      || (item.overallStatus === 'PASS') !== (item.sourcePreserved && item.phases.length === expected.length
        && item.phases.every(row => row.status === 'PASS' && row.exitCode === 0))) reject();
  }
  const phases = PROJECT_PHASES.flatMap(id => {
    const rows = lanes.flatMap(item => item.phases.filter(row => row.id === id));
    // Setup repeats per runner: report a failed copy ahead of a passing one.
    return rows.length ? [rows.find(row => row.status !== 'PASS') ?? rows[0]] : [];
  });
  const sourcePreserved = lanes.every(item => item.sourcePreserved);
  const pass = sourcePreserved && lanes.every(item => item.overallStatus === 'PASS')
    && JSON.stringify(phases.map(row => row.id)) === JSON.stringify(PROJECT_PHASES) && phases.every(row => row.status === 'PASS');
  return { schemaVersion: 'pos-cafe-light-ci-v2', ...Object.fromEntries(LANE_IDENTITY.map(key => [key, first[key]])),
    deferredFeatureGates: first.deferredFeatureGates, sourcePreserved, peakOwnedBytes: Math.max(...lanes.map(item => item.peakOwnedBytes)),
    overallStatus: pass ? 'PASS' : 'FAIL',
    lanes: lanes.map(item => ({ lane: item.lane, status: item.overallStatus, elapsedMs: item.phases.reduce((sum, row) => sum + row.elapsedMs, 0) })),
    phases };
}

// Same order as sort() with no compare function: compare as strings by UTF-16 code units (SonarQube S2871).
function compareDefaultOrder(left, right) {
  const a = String(left);
  const b = String(right);
  return a < b ? -1 : a > b ? 1 : 0;
}
