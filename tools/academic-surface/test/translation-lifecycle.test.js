// Life cycle of a translated page (TRANSLATION_POLICY.md sections 5 and 8).
//
// Four states, all decided by the translation's own front matter, never by a
// clock:
//   unpublished  translation_of + published: false (no human review recorded)
//   published    translation_of + source_reviewed + reviewed_by, source current
//   stale        published, the English source changed, source_changed recorded
//   withdrawn    withdrawn_from + withdrawn_on instead of translation_of: the URL
//                stays as a noindex bridge page, outside hreflang, the sitemap
//                and the language link
// A withdrawn page may be published again; the withdrawal date then moves to
// previously_withdrawn, and every withdrawal date must have a CHANGELOG entry,
// so the history is never lost.
//
// The states are exercised with in-memory fixtures; no translation is added to
// the site to test them.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, '..', '..', '..');
const read = (...p) => readFileSync(join(REPO_ROOT, ...p), 'utf8');
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const sha = (b) => createHash('sha256').update(b).digest('hex');

function frontMatter(raw) {
  if (!raw.startsWith('---')) return {};
  const end = raw.indexOf('\n---', 3);
  if (end === -1) return {};
  const out = {};
  for (const line of raw.slice(3, end).split('\n')) {
    const m = line.match(/^([A-Za-z_][\w-]*):\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return out;
}

// Does CHANGELOG record this page on this date? One line naming both.
const recorded = (changelog, permalink, date) =>
  changelog.split('\n').some((l) => l.includes(permalink) && l.includes(date));

// Does CHANGELOG record this page on some date strictly between `after` and
// `before` (a republication between two withdrawals)? `before` may be null.
const recordedBetween = (changelog, permalink, after, before) =>
  changelog.split('\n').filter((l) => l.includes(permalink))
    .some((l) => (l.match(/\d{4}-\d{2}-\d{2}/g) ?? []).some((d) => d > after && (!before || d < before)));

// Every withdrawal date the page's file has ever carried in its git history
// must still be in its front matter history. Returns null in a shallow clone,
// where the history is not available.
export function lostWithdrawals(file, fm, cwd) {
  if (execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd, encoding: 'utf8' }).trim() === 'true') return null;
  const log = execFileSync('git', ['log', '-p', '--format=', '--', file], { cwd, encoding: 'utf8' });
  const seen = new Set([...log.matchAll(/^[+-](?:withdrawn_on|previously_withdrawn):\s*(.*)$/gm)].flatMap((m) => m[1].match(/\d{4}-\d{2}-\d{2}/g) ?? []));
  const kept = new Set([...(fm.previously_withdrawn ?? '').split(/\s+/), fm.withdrawn_on].filter(Boolean));
  return [...seen].filter((d) => !kept.has(d)).sort();
}

export function lifecycleState(fm, { changelog, sourceBytes }) {
  const problems = [];
  const previous = (fm.previously_withdrawn ?? '').split(/\s+/).filter(Boolean);
  for (const d of previous) {
    if (!DATE.test(d)) problems.push(`previously_withdrawn: ${d} is not YYYY-MM-DD`);
    else if (!recorded(changelog, fm.permalink, d)) problems.push(`no CHANGELOG entry for ${fm.permalink} withdrawn on ${d}`);
  }
  // The history is append-only and chronological; every earlier withdrawal was
  // followed by a republication, which CHANGELOG records before the next event.
  const events = [...previous, ...(fm.withdrawn_on !== undefined ? [fm.withdrawn_on] : [])];
  for (let i = 1; i < events.length; i++) {
    if (!(events[i - 1] < events[i])) problems.push(`withdrawal history out of order: ${events[i - 1]} then ${events[i]}`);
  }
  previous.forEach((d, i) => {
    if (DATE.test(d) && !recordedBetween(changelog, fm.permalink, d, events[i + 1] ?? null)) {
      problems.push(`no CHANGELOG entry for the republication of ${fm.permalink} after the withdrawal on ${d}`);
    }
  });

  if (fm.withdrawn_on !== undefined) {
    if (fm.translation_of) problems.push('a withdrawn page must not declare translation_of');
    if (!fm.withdrawn_from) problems.push('a withdrawn page names its English source in withdrawn_from');
    if (!DATE.test(fm.withdrawn_on)) problems.push(`withdrawn_on: ${fm.withdrawn_on} is not YYYY-MM-DD`);
    else if (!recorded(changelog, fm.permalink, fm.withdrawn_on)) problems.push(`no CHANGELOG entry for ${fm.permalink} withdrawn on ${fm.withdrawn_on}`);
    return { state: 'withdrawn', problems };
  }
  if (!fm.translation_of) return { state: 'not a translation', problems };

  const reviewed = DATE.test(fm.source_reviewed ?? '') && Boolean(fm.reviewed_by);
  if (!reviewed) {
    if (fm.published !== 'false') problems.push('no human review recorded: the page must carry published: false');
    return { state: 'unpublished', problems };
  }
  for (const d of previous) {
    if (DATE.test(d) && fm.source_reviewed <= d) problems.push(`republished without a new review: source_reviewed ${fm.source_reviewed} is not after the withdrawal on ${d}`);
  }
  const stale = sha(sourceBytes) !== fm.source_sha256;
  if (stale && !fm.source_changed) problems.push('source changed: record source_changed');
  if (!stale && fm.source_changed) problems.push('translation is current: remove source_changed');
  return { state: stale ? 'stale' : 'published', problems };
}

// ---- controlled fixtures -------------------------------------------------

const SOURCE = Buffer.from('# What this is\n');
const CHANGED = Buffer.from('# What this is\n\nA later English change.\n');
const BASE = { lang: 'es', permalink: '/es/x/', translation_of: 'X.md', source_sha256: sha(SOURCE) };
const REVIEWED = { ...BASE, source_reviewed: '2027-01-10', reviewed_by: 'Reviewer' };
const LOG = [
  '- Withdrew the Spanish translation /es/x/ on 2027-03-01: reason.',
  '- Republished the Spanish translation /es/x/ on 2027-04-02 after review.',
  '- Withdrew the Spanish translation /es/x/ on 2027-06-01: reason.',
  '- Republished the Spanish translation /es/x/ on 2027-07-05 after review.'
].join('\n');
const ctx = (sourceBytes = SOURCE, changelog = LOG) => ({ sourceBytes, changelog });

test('state 1, unpublished: published: false until a human review is recorded', () => {
  assert.deepEqual(lifecycleState({ ...BASE, published: 'false' }, ctx()), { state: 'unpublished', problems: [] });
  assert.equal(lifecycleState(BASE, ctx()).problems.length, 1);
});

test('state 2, published and current', () => {
  assert.deepEqual(lifecycleState(REVIEWED, ctx()), { state: 'published', problems: [] });
});

test('state 3, published and stale: drift is recorded, never repaired or withdrawn', () => {
  assert.equal(lifecycleState(REVIEWED, ctx(CHANGED)).problems.length, 1);
  // A stale notice years old is still only stale: there is no withdrawal by expiry.
  assert.deepEqual(lifecycleState({ ...REVIEWED, source_changed: '2027-02-01' }, ctx(CHANGED)), { state: 'stale', problems: [] });
});

test('state 4, withdrawn: bridge page, no translation_of, recorded in CHANGELOG', () => {
  const { translation_of, ...rest } = REVIEWED;
  const withdrawn = { ...rest, withdrawn_from: 'X.md', withdrawn_on: '2027-03-01' };
  assert.deepEqual(lifecycleState(withdrawn, ctx()), { state: 'withdrawn', problems: [] });
  assert.match(lifecycleState({ ...withdrawn, translation_of: 'X.md' }, ctx()).problems.join(), /must not declare translation_of/);
  assert.match(lifecycleState(withdrawn, ctx(SOURCE, '')).problems.join(), /no CHANGELOG entry/);
  assert.match(lifecycleState({ ...withdrawn, withdrawn_from: undefined }, ctx()).problems.join(), /withdrawn_from/);
});

test('republication keeps the history and requires a new review after the withdrawal', () => {
  const republished = { ...REVIEWED, source_reviewed: '2027-04-02', previously_withdrawn: '2027-03-01' };
  assert.deepEqual(lifecycleState(republished, ctx()), { state: 'published', problems: [] });
  assert.match(lifecycleState({ ...republished, source_reviewed: '2027-02-15' }, ctx()).problems.join(), /without a new review/);
  assert.match(lifecycleState(republished, ctx(SOURCE, '')).problems.join(), /no CHANGELOG entry/);
});

test('two consecutive cycles of withdrawal and republication keep every event', () => {
  const { translation_of, ...rest } = REVIEWED;
  const steps = [
    ['withdrawn', { ...rest, withdrawn_from: 'X.md', withdrawn_on: '2027-03-01' }],
    ['published', { ...REVIEWED, source_reviewed: '2027-04-02', previously_withdrawn: '2027-03-01' }],
    ['withdrawn', { ...rest, source_reviewed: '2027-04-02', withdrawn_from: 'X.md', withdrawn_on: '2027-06-01', previously_withdrawn: '2027-03-01' }],
    ['published', { ...REVIEWED, source_reviewed: '2027-07-05', previously_withdrawn: '2027-03-01 2027-06-01' }]
  ];
  for (const [state, fm] of steps) assert.deepEqual(lifecycleState(fm, ctx()), { state, problems: [] });
  const [, , , last] = steps.map(([, fm]) => fm);
  // Out of order, or a republication missing from CHANGELOG, is rejected.
  assert.match(lifecycleState({ ...last, previously_withdrawn: '2027-06-01 2027-03-01' }, ctx()).problems.join(), /out of order/);
  const noFirstRepublication = LOG.split('\n').filter((l) => !l.includes('2027-04-02')).join('\n');
  assert.match(lifecycleState(last, ctx(SOURCE, noFirstRepublication)).problems.join(), /republication of \/es\/x\/ after the withdrawal on 2027-03-01/);
  // A second withdrawal dated before the first is rejected.
  assert.match(lifecycleState({ ...steps[2][1], withdrawn_on: '2027-02-01' }, ctx()).problems.join(), /out of order/);
});

// ---- the repository itself ----------------------------------------------

const langPages = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.md'], { cwd: REPO_ROOT, encoding: 'utf8' })
  .split('\n').filter(Boolean).filter((f) => !f.startsWith('tools/') && !f.startsWith('node_modules/'))
  .map((file) => ({ file, fm: frontMatter(read(file)) }))
  .filter(({ fm }) => fm.translation_of || fm.withdrawn_on || fm.withdrawn_from || fm.previously_withdrawn);

test('every translated or withdrawn page in the repository is in a valid state', () => {
  const changelog = read('CHANGELOG.md');
  assert.ok(langPages.length >= 1);
  for (const { file, fm } of langPages) {
    const src = fm.translation_of ?? fm.withdrawn_from;
    assert.ok(src && existsSync(join(REPO_ROOT, src)), `${file}: source ${src}`);
    const { problems } = lifecycleState(fm, { changelog, sourceBytes: readFileSync(join(REPO_ROOT, src)) });
    assert.deepEqual(problems, [], file);
  }
});

test('no withdrawal recorded in a page\'s git history has been dropped from its front matter', (t) => {
  for (const { file, fm } of langPages) {
    const lost = lostWithdrawals(file, fm, REPO_ROOT);
    if (lost === null) { t.diagnostic('shallow clone: git history not available'); return; }
    assert.deepEqual(lost, [], `${file}: withdrawal dates missing from previously_withdrawn`);
  }
});

test('layout: noindex and the bridge page only for withdrawn_on; no clock in the decision', () => {
  const layout = read('_layouts', 'default.html');
  assert.match(layout, /\{%- if page\.withdrawn_on %\}\s*<meta name="robots" content="noindex">\s*\{%- endif %\}/);
  assert.equal((layout.match(/name="robots"/g) ?? []).length, 1);
  assert.match(layout, /ui\.withdrawn_body \| replace: "%date%", page\.withdrawn_on/);
  assert.match(layout, /\{%- else %\}\s*\{\{ content \}\}\s*\{%- endif %\}/);
  assert.doesNotMatch(layout, /site\.time|"now"/, 'no state may depend on the build date');
});

test('sitemap: a withdrawn page is excluded, a translation is listed with alternates', () => {
  const builder = read('tools', 'sitemap', 'build-sitemap.mjs');
  assert.match(builder, /withdrawn_on:.*\n\s*skipped\.push\(\[loc, 'withdrawn translation/);
  assert.match(builder, /fmKey\(e\.file, 'translation_of'\)/);
});
