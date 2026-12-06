// Translation invariants for the public site (audit 2026-07-25, P-7, phases 3
// and 6). Draft rules, pending TRANSLATION_POLICY.md (P-5): they hold for the
// single pilot pair WHAT_THIS_IS.md -> es/que-es-esto.md and for any page that
// later declares `translation_of`.
//
// Design, in short:
//   * English is the source and never knows a translation exists.
//   * A translation declares, in its own front matter, `lang`, `translation_of`,
//     `source_sha256` (of the English file it translates) and `source_reviewed`.
//   * The layout derives lang / og:locale / inLanguage and the reciprocal
//     hreflang set from those keys (one source, see _layouts/default.html).
//   * A drifted source is reported, not repaired, and never blocks English: a
//     hash mismatch is emitted as a diagnostic, not as a failure.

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
    .filter((p) => p.fm.translation_of);
}

const PAGES = translations();

// Surfaces that stay in English permanently (audit §8.3 decision 5 and §8.6):
// normative text, schema, governed vocabulary, machine contracts, citations and
// the historical NIST comment.
const NEVER_TRANSLATED = [/^spec\//, /^docs\/cli\//, /^TERMINOLOGY\.md$/, /^works\//, /^nist-comment\//, /schema\.json$/];

test('the pilot translation exists and is the only one (one pair first)', () => {
  assert.deepEqual(PAGES.map((p) => p.file), ['es/que-es-esto.md']);
});

for (const p of PAGES) {
  const { file, raw, fm } = p;

  test(`${file}: declares lang, source, source hash and review date`, () => {
    assert.match(fm.lang ?? '', /^[a-z]{2}(-[A-Za-z0-9]+)?$/);
    assert.notEqual(fm.lang, 'en');
    assert.ok(existsSync(join(REPO_ROOT, fm.translation_of)), `missing source ${fm.translation_of}`);
    assert.match(fm.source_sha256 ?? '', /^[0-9a-f]{64}$/);
    assert.match(fm.source_reviewed ?? '', /^\d{4}-\d{2}-\d{2}$/);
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
    assert.doesNotMatch(raw, /manifiest[oa]s?\b/i, 'audit §3.2: "manifiesto" is prohibited');
    assert.doesNotMatch(raw, /Manifiesto del Agente/i);
  });

  test(`${file}: source hash is current, or the drift is reported`, (t) => {
    const actual = createHash('sha256').update(readFileSync(join(REPO_ROOT, fm.translation_of))).digest('hex');
    if (actual !== fm.source_sha256) {
      // Reported, not repaired, and English is never blocked (audit §6.1 step 2).
      t.diagnostic(`STALE: ${file} translates ${fm.translation_of} at ${fm.source_sha256.slice(0, 12)}, source is now ${actual.slice(0, 12)}`);
    }
    assert.ok(true);
  });

  test(`${file}: the English source carries no translation metadata`, () => {
    const src = frontMatter(read(fm.translation_of));
    assert.equal(src.translation_of, undefined);
    assert.ok(!src.lang || src.lang === 'en');
  });
}

// The layout must take the language from the page. These are template checks;
// the rendered output is verified with a real Jekyll build (see the session
// record), because Liquid is not executed here.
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

test('default layout: a translation shows the non-normative notice', () => {
  const layout = read('_layouts', 'default.html');
  assert.match(layout, /if page\.translation_of and source_page/);
  assert.match(layout, /no normativa/);
  assert.match(layout, /prevalece el original en inglés/);
});
