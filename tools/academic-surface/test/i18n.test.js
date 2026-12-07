// Translation invariants for the public site, as set out in
// TRANSLATION_POLICY.md. They hold for the pilot pair WHAT_THIS_IS.md ->
// es/que-es-esto.md and for any page that later declares `translation_of`.
//
// Design, in short:
//   * English is the source and never knows a translation exists.
//   * A translation declares, in its own front matter, `lang`, `translation_of`,
//     `source_sha256` (of the English file it translates) and `source_reviewed`.
//   * The layout derives lang / og:locale / inLanguage and the reciprocal
//     hreflang set from those keys (one source, see _layouts/default.html).
//   * A drifted source never requires the translation to be updated. It does
//     require the drift to be recorded: the translation must carry
//     `source_changed` (the date the drift was detected), which makes the
//     layout show the dated stale notice. CI fails until that date is there.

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

// Every Markdown page in the working tree (tracked or not) that declares a
// translation. Read from the file system, not from git, so a new translation is
// checked before it is committed.
function translations() {
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.md'], { cwd: REPO_ROOT, encoding: 'utf8' })
    .split('\n').filter(Boolean).filter((f) => !f.startsWith('tools/') && !f.startsWith('node_modules/'));
  return files
    .map((file) => ({ file, raw: read(file) }))
    .map((p) => ({ ...p, fm: frontMatter(p.raw) }))
    .filter((p) => p.fm.translation_of || p.fm.withdrawn_from);
}

// Pages that currently translate a source. A withdrawn translation (bridge page,
// TRANSLATION_POLICY.md section 8) keeps its file but is checked in
// translation-lifecycle.test.js.
const ALL_PAGES = translations();
const PAGES = ALL_PAGES.filter((p) => p.fm.translation_of);

// Drift between a translation and its English source. The English change is
// never blocked: it only has to add the date it was detected (`source_changed`)
// to the translation's front matter, which makes the layout show the dated
// stale notice. A current translation must not carry that key.
export function driftState(fm, sourceBytes) {
  const actual = createHash('sha256').update(sourceBytes).digest('hex');
  const stale = actual !== fm.source_sha256;
  const problems = [];
  if (fm.source_changed !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(fm.source_changed)) problems.push(`source_changed must be YYYY-MM-DD, got ${fm.source_changed}`);
  if (stale && !fm.source_changed) problems.push(`source changed (now ${actual.slice(0, 12)}): add source_changed: <date detected> to ${fm.translation_of}'s translation`);
  if (!stale && fm.source_changed) problems.push('translation is current: remove source_changed');
  if (stale && fm.source_changed && fm.source_reviewed && fm.source_changed < fm.source_reviewed) problems.push('source_changed predates source_reviewed');
  return { actual, stale, problems };
}

// Surfaces that stay in English permanently (TRANSLATION_POLICY.md section 2):
// normative text, schema, governed vocabulary, machine contracts, citations and
// the historical NIST comment.
const NEVER_TRANSLATED = [/^spec\//, /^TERMINOLOGY\.md$/, /^nist-comment\//, /schema\.json$/, /^works\/.*\/cite\.[a-z]+$/, /^llms\.txt$/, /^\.well-known\//];

test('the pilot translation exists and is the only one (one pair first)', () => {
  assert.deepEqual(ALL_PAGES.map((p) => p.file), ['es/que-es-esto.md']);
});

for (const p of PAGES) {
  const { file, raw, fm } = p;

  test(`${file}: declares lang, source, source hash and review date`, () => {
    assert.match(fm.lang ?? '', /^[a-z]{2}(-[A-Za-z0-9]+)?$/);
    assert.notEqual(fm.lang, 'en');
    assert.ok(existsSync(join(REPO_ROOT, fm.translation_of)), `missing source ${fm.translation_of}`);
    assert.match(fm.source_sha256 ?? '', /^[0-9a-f]{64}$/);
  });

  test(`${file}: is published only after a recorded human review`, () => {
    const reviewed = /^\d{4}-\d{2}-\d{2}$/.test(fm.source_reviewed ?? '') && Boolean(fm.reviewed_by);
    if (fm.source_reviewed !== undefined || fm.reviewed_by !== undefined) {
      assert.ok(reviewed, 'source_reviewed (YYYY-MM-DD) and reviewed_by go together');
    }
    if (!reviewed) assert.equal(fm.published, 'false', 'no human review recorded: the page must carry published: false');
  });

  test(`${file}: is served under /${fm.lang}/ with its own permalink`, () => {
    assert.ok((fm.permalink ?? '').startsWith(`/${fm.lang}/`), `permalink ${fm.permalink}`);
  });

  test(`${file}: translates a page that may be translated`, () => {
    assert.ok(!NEVER_TRANSLATED.some((re) => re.test(fm.translation_of)), `${fm.translation_of} stays English-only`);
  });

  test(`${file}: keeps "Agent Manifest" as a proper name and never says "manifiesto"`, () => {
    const body = raw.slice(raw.indexOf('\n---', 3) + 4);
    assert.ok(body.includes('Agent Manifest'), 'the proper name must appear untranslated');
    assert.doesNotMatch(raw, /manifiest[oa]s?\b/i, '"manifiesto" names a different thing (TRANSLATION_POLICY.md section 3)');
    assert.doesNotMatch(raw, /Manifiesto del Agente/i);
  });

  test(`${file}: a drifted source is marked with source_changed, a current one is not`, (t) => {
    const state = driftState(fm, readFileSync(join(REPO_ROOT, fm.translation_of)));
    if (state.stale) t.diagnostic(`STALE: ${file} translates ${fm.translation_of} at ${fm.source_sha256.slice(0, 12)}, source is now ${state.actual.slice(0, 12)}`);
    assert.deepEqual(state.problems, []);
  });

  test(`${file}: the English source carries no translation metadata`, () => {
    const src = frontMatter(read(fm.translation_of));
    assert.equal(src.translation_of, undefined);
    assert.ok(!src.lang || src.lang === 'en');
  });
}

// The layout must take the language from the page. These are template checks;
// Liquid is not executed here, so the rendered output is checked with a Jekyll
// build before a translation is merged.
test('default layout: <html lang> comes from the page, not a literal', () => {
  const layout = read('_layouts', 'default.html');
  assert.doesNotMatch(layout, /<html lang="en">/);
  assert.match(layout, /<html lang="\{\{ page_lang \}\}">/);
  assert.match(layout, /assign page_lang = page\.lang \| default: site\.lang \| default: "en"/);
});

test('default layout: og:locale and JSON-LD inLanguage follow the page language', () => {
  const layout = read('_layouts', 'default.html');
  assert.doesNotMatch(layout, /og:locale" content="en_US"/);
  assert.doesNotMatch(layout, /"inLanguage": "en"/);
  assert.match(layout, /"inLanguage": \{\{ page_lang \| jsonify \}\}/);
});

test('default layout: hreflang is derived from translation_of, including x-default', () => {
  const layout = read('_layouts', 'default.html');
  assert.match(layout, /where: "translation_of", page\.path/);
  assert.match(layout, /hreflang="x-default"/);
});

test('TRANSLATION_POLICY.md exists and keeps the rules these tests enforce', () => {
  const policy = read('TRANSLATION_POLICY.md');
  for (const key of ['translation_of', 'source_sha256', 'source_reviewed', 'source_changed', 'noindex', 'never withdrawn automatically']) {
    assert.ok(policy.includes(key), `policy no longer mentions ${key}`);
  }
});

test('policy exclusions: explanatory pages may be translated, protected contracts may not', () => {
  const blocked = (f) => NEVER_TRANSLATED.some((re) => re.test(f));
  for (const f of ['docs/cli/index.md', 'works/e-principle/index.md', 'WHY_THIS_EXISTS.md']) assert.equal(blocked(f), false, f);
  for (const f of ['spec/v1.0/spec.md', 'TERMINOLOGY.md', 'nist-comment/index.md', 'works/e-principle/cite.bib', 'llms.txt']) assert.equal(blocked(f), true, f);
});

// Interface strings live in _data/i18n.yml, one entry per language, so the
// layout carries no translated text and a new language does not change it.
function i18nData() {
  const out = {};
  let lang = null;
  for (const line of read('_data', 'i18n.yml').split('\n')) {
    if (/^\s*#/.test(line) || !line.trim()) continue;
    const top = line.match(/^([a-z]{2}(?:-[A-Za-z0-9]+)?):\s*$/);
    if (top) { lang = top[1]; out[lang] = {}; continue; }
    const kv = line.match(/^  ([a-z_]+):\s*(.*)$/);
    if (kv && lang) out[lang][kv[1]] = kv[2];
  }
  return out;
}
const UI = i18nData();
const NOTICE_KEYS = ['language_name', 'language_nav', 'og_locale', 'notice_title', 'notice_body', 'reviewed_on', 'stale_title', 'stale_body', 'withdrawn_title', 'withdrawn_body'];

test('i18n data: every translation language has every interface string', () => {
  assert.ok(UI.en?.language_name && UI.en?.og_locale, 'English entry');
  for (const p of PAGES) for (const key of NOTICE_KEYS) assert.ok(UI[p.fm.lang]?.[key], `${p.fm.lang}.${key}`);
});

test('i18n data: Spanish notice wording (non-normative, English prevails, detection date)', () => {
  assert.match(UI.es.notice_title, /no normativa/);
  assert.match(UI.es.notice_body, /prevalece el original en inglés/);
  assert.match(UI.es.notice_body, /%source%/);
  assert.match(UI.es.notice_body, /%spec%/);
  assert.match(UI.es.stale_body, /^Se detectó el %date% que el original en inglés había cambiado/);
  assert.match(UI.es.stale_body, /%source%/);
  assert.equal(UI.es.language_name, 'Español');
  assert.equal(UI.en.language_name, 'English');
});

test('default layout: no translated text, strings and og:locale from _data/i18n.yml', () => {
  const layout = read('_layouts', 'default.html');
  assert.doesNotMatch(layout, /Traducción|Español|Consult[aá]/);
  assert.match(layout, /assign ui = site\.data\.i18n\[page_lang\]/);
  assert.match(layout, /og_locale = page\.og_locale \| default: ui\.og_locale \| default: "en_US"/);
});

test('default layout: notice, review date and stale notice are driven by front matter', () => {
  const layout = read('_layouts', 'default.html');
  assert.match(layout, /if page\.translation_of and source_page/);
  assert.match(layout, /if page\.source_reviewed %\} \{\{ ui\.reviewed_on/);
  assert.match(layout, /if page\.source_changed %\}/);
  assert.match(layout, /ui\.stale_body \| replace: "%date%", page\.source_changed/);
});

test('default layout: the language link exists only where a published translation exists', () => {
  const layout = read('_layouts', 'default.html');
  const i = layout.indexOf('<nav class="lang-switch"');
  assert.ok(i > 0);
  assert.match(layout.slice(0, i), /if source_page and translations\.size > 0 %\}\s*$/);
  assert.match(layout, /<nav class="lang-switch" aria-label="\{\{ ui\.language_nav/);
  assert.doesNotMatch(layout, /flag|emoji|<img[^>]*lang-switch/i);
});

// Controlled, reproducible drift test: the pilot source is altered in memory
// only, so change detection is shown without touching any public page.
test('drift detection: an in-memory change to the source is detected and needs source_changed', () => {
  const p = PAGES[0] ?? { fm: { translation_of: 'WHAT_THIS_IS.md', source_sha256: createHash('sha256').update(readFileSync(join(REPO_ROOT, 'WHAT_THIS_IS.md'))).digest('hex') } };
  const src = readFileSync(join(REPO_ROOT, p.fm.translation_of));
  const altered = Buffer.concat([src, Buffer.from('\n')]);
  const { source_changed, ...unmarked } = p.fm;
  assert.equal(driftState(unmarked, src).stale, false);
  const drifted = driftState(unmarked, altered);
  assert.equal(drifted.stale, true);
  assert.equal(drifted.problems.length, 1);
  assert.deepEqual(driftState({ ...unmarked, source_changed: '2099-01-01' }, altered).problems, []);
  assert.equal(driftState({ ...unmarked, source_changed: '2099-01-01' }, src).problems.length, 1);
});

// The editorial charter and its machine mirror never diverge (EDITORIAL-SYSTEM
// v2.1, VI.2): the LanguageSwitch is listed in Part IV with its amendment, and
// the CSS that renders it lives in the shared module.
test('editorial charter: LanguageSwitch is in the closed component set and in editorial.js', () => {
  const charter = read('tools', 'academic-surface', 'docs', 'EDITORIAL-SYSTEM-v2.1.md');
  const partIV = charter.slice(charter.indexOf('# PART IV'), charter.indexOf('# PART V '));
  assert.match(partIV, /\*\*LanguageSwitch\*\*/);
  assert.match(charter, /## Appendix G · Amendment: LanguageSwitch \(ratified 2026-12-06\)/);
  assert.doesNotMatch(partIV, /LanguageSwitch\*\* — \*proposed/);
  const mirror = read('tools', 'academic-surface', 'src', 'lib', 'editorial.js');
  assert.match(mirror, /header\.site \.lang-switch\{/);
  assert.match(mirror, /\.translation-notice\{ border-left:2px solid var\(--rule-strong\); background:var\(--paper-sunk\)/);
  assert.match(read('TRANSLATION_POLICY.md'), /LanguageSwitch/);
});
