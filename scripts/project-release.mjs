// Verify the exact source for the environment-protected public demo release.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hash, PROJECT_REPOSITORY, PROJECT_REPOSITORY_ID } from './project-ci-results.mjs';

export const PRODUCTION_ENABLED = true;
const refuse = () => { throw new Error('FRONTEND_RELEASE_BLOCKED'); };
export function verifyReleaseRun(run, input, policy) {
  if (!/^[a-f0-9]{40}$/.test(input.sourceSHA ?? '') || !/^[1-9][0-9]*$/.test(String(input.runId ?? ''))
    || !Number.isSafeInteger(input.attempt) || input.attempt < 1
    || run.repository?.full_name !== PROJECT_REPOSITORY || run.repository?.id !== PROJECT_REPOSITORY_ID
    || run.head_repository?.full_name !== PROJECT_REPOSITORY || run.head_repository?.id !== PROJECT_REPOSITORY_ID
    || String(run.id) !== String(input.runId) || run.run_attempt !== input.attempt || run.head_sha !== input.sourceSHA
    || run.event !== 'push' || run.status !== 'completed' || run.conclusion !== 'success'
    || run.path !== '.github/workflows/ci.yml' || !policy.allowedSourceBranches.includes(run.head_branch)) refuse();
  return true;
}

// An automatic release starts only from a successful automatic Preview of the
// same main source. A manual Preview (for example a rotation run) never starts one.
export function verifyPreviewRun(run, sourceSHA) {
  if (!/^[a-f0-9]{40}$/.test(sourceSHA ?? '')
    || run.repository?.full_name !== PROJECT_REPOSITORY || run.repository?.id !== PROJECT_REPOSITORY_ID
    || run.head_repository?.full_name !== PROJECT_REPOSITORY || run.head_repository?.id !== PROJECT_REPOSITORY_ID
    || run.path !== '.github/workflows/frontend-preview.yml' || run.event !== 'workflow_run'
    || run.status !== 'completed' || run.conclusion !== 'success'
    || run.head_branch !== 'main' || run.head_sha !== sourceSHA) refuse();
  return true;
}

// Pick the newest push CI run listed for the source; verifyReleaseRun then
// proves its exact attempt the same way as a manual dispatch.
export function selectReleaseRun(listing, sourceSHA) {
  const runs = Array.isArray(listing?.workflow_runs) ? listing.workflow_runs.filter(run => run?.head_sha === sourceSHA
    && run.event === 'push' && run.path === '.github/workflows/ci.yml' && Number.isSafeInteger(run.id) && run.id > 0
    && Number.isSafeInteger(run.run_attempt) && run.run_attempt > 0) : [];
  if (!runs.length) refuse();
  const run = runs.reduce((newest, item) => item.id > newest.id ? item : newest);
  return { sourceSHA, runId: String(run.id), attempt: run.run_attempt };
}

export function verifyReleaseEnvironment(environment, branches, policy) {
  const review = environment.protection_rules?.find(rule => rule.type === 'required_reviewers');
  const reviewers = review?.reviewers?.map(entry => entry.type === 'User' ? entry.reviewer?.login : null);
  // GitHub environment names are case-insensitive; Vercel's existing environment
  // is named Production. Never create a duplicate or erase deployment history.
  if (typeof environment.name !== 'string' || environment.name.toLowerCase() !== 'production' || environment.can_admins_bypass !== false || !reviewers
    || reviewers.length !== policy.reviewers.length || [...reviewers].sort(compareDefaultOrder).join(',') !== [...policy.reviewers].sort(compareDefaultOrder).join(',')
    || review.prevent_self_review !== false || environment.deployment_branch_policy?.protected_branches !== false
    || environment.deployment_branch_policy?.custom_branch_policies !== true
    || branches.length !== 1 || branches[0].name !== 'main' || branches[0].type !== 'branch') refuse();
  return true;
}

export function verifyReleaseFiles(files, policy) {
  if (Object.keys(files).sort(compareDefaultOrder).join('\0') !== Object.keys(policy.trustedFiles).sort(compareDefaultOrder).join('\0')) refuse();
  for (const [path, digest] of Object.entries(policy.trustedFiles)) if (hash(files[path]) !== digest) refuse();
  return true;
}


async function main() {
  if (process.argv[2] !== 'verify' || process.env.GITHUB_REPOSITORY !== PROJECT_REPOSITORY
    || process.env.GITHUB_REPOSITORY_ID !== String(PROJECT_REPOSITORY_ID)
    || !['workflow_dispatch', 'workflow_run'].includes(process.env.GITHUB_EVENT_NAME)
    || process.env.GITHUB_REF !== 'refs/heads/main') refuse();
  const policy = JSON.parse(readFileSync(resolve('ci/release-policy.json'), 'utf8'));
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const get = async path => {
    const response = await fetch(`https://api.github.com/repos/${PROJECT_REPOSITORY}/${path}`, {
      headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28' }, signal: AbortSignal.timeout(15000) });
    if (!response.ok || Number(response.headers.get('content-length') ?? 0) > 2 * 1024 ** 2) refuse();
    const text = await response.text(); if (text.length > 2 * 1024 ** 2) refuse();
    return JSON.parse(text);
  };
  let input;
  if (process.env.GITHUB_EVENT_NAME === 'workflow_run') {
    // Re-read the triggering Preview run rather than trusting the payload alone.
    const previewId = event.workflow_run?.id;
    if (event.action !== 'completed' || !Number.isSafeInteger(previewId) || previewId < 1) refuse();
    const sourceSHA = process.env.GITHUB_SHA;
    verifyPreviewRun(await get(`actions/runs/${previewId}`), sourceSHA);
    input = selectReleaseRun(await get(`actions/workflows/ci.yml/runs?head_sha=${sourceSHA}`
      + '&event=push&branch=main&status=success&per_page=20'), sourceSHA);
  } else {
    // Read dispatch fields privately; putting free-text inputs in a step env would
    // make the runner print them before validation.
    const supplied = event.inputs;
    input = { sourceSHA: supplied?.source_sha, runId: supplied?.ci_run_id, attempt: Number(supplied?.ci_attempt) };
  }
  if (!/^[a-f0-9]{40}$/.test(input.sourceSHA ?? '') || !/^[1-9][0-9]*$/.test(input.runId ?? '')
    || !Number.isSafeInteger(input.attempt) || input.attempt < 1) refuse();
  const run = await get(`actions/runs/${input.runId}/attempts/${input.attempt}`);
  verifyReleaseRun(run, input, policy);
  const files = {};
  for (const path of Object.keys(policy.trustedFiles)) {
    if (!/^[.A-Za-z0-9_/-]+$/.test(path) || path.includes('..')) refuse();
    const file = await get(`contents/${path}?ref=${input.sourceSHA}`);
    if (file.encoding !== 'base64' || typeof file.content !== 'string' || file.size > 1024 ** 2) refuse();
    files[path] = Buffer.from(file.content, 'base64');
  }
  verifyReleaseFiles(files, policy);
  verifyReleaseEnvironment(await get('environments/production'),
    (await get('environments/production/deployment-branch-policies')).branch_policies, policy);
  if (!PRODUCTION_ENABLED || policy.productionEnabled !== true || process.env.GITHUB_SHA !== input.sourceSHA
    || process.env.GITHUB_WORKFLOW_SHA !== input.sourceSHA || (await get('git/ref/heads/main')).object?.sha !== input.sourceSHA) refuse();
  console.log('FRONTEND_PUBLIC_DEMO_PREFLIGHT_VALID');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(() => { console.log('FRONTEND_RELEASE_BLOCKED'); process.exitCode = 1; });
}

// Same order as sort() with no compare function: compare as strings by UTF-16 code units (SonarQube S2871).
function compareDefaultOrder(left, right) {
  const a = String(left);
  const b = String(right);
  return a < b ? -1 : a > b ? 1 : 0;
}
