// Per-page licence on the public site. The default layout resolves one entry of
// _data/licenses.yml (the page's `license:` key, else `default`) and uses it for
// both the visible footer notice and the JSON-LD `license`, so the two cannot
// disagree. A page declares a licence only from a known key; with no key every
// page renders exactly as before (CC BY 4.0, REUSE.toml's general licence).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, '..', '..', '..');
const read = (...p) => readFileSync(join(REPO_ROOT, ...p), 'utf8');

// Minimal reader for the fixed shape of _data/licenses.yml.
function licenses() {
  const out = { default: null, licenses: {} };
  let key = null;
  for (const line of read('_data', 'licenses.yml').split('\n')) {
    if (/^\s*(#|$)/.test(line)) continue;
    let m;
    if ((m = line.match(/^default:\s*(\S+)$/))) out.default = m[1];
    else if ((m = line.match(/^  ([A-Za-z0-9.+-]+):$/))) out.licenses[(key = m[1])] = {};
    else if ((m = line.match(/^    (name|url):\s*(.+)$/)) && key) out.licenses[key][m[1]] = m[2];
  }
  return out;
}
const L = licenses();

test('licences data: the default is the general licence of REUSE.toml and is defined', () => {
  const reuse = read('REUSE.toml');
  const general = reuse.match(/path = "\*\*"[\s\S]*?SPDX-License-Identifier = "([^"]+)"/)[1];
  assert.equal(L.default, general);
  assert.deepEqual(L.licenses[L.default], { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' });
  for (const [id, v] of Object.entries(L.licenses)) {
    assert.ok(v.name && /^https:\/\//.test(v.url), id);
    assert.ok(read('LICENSES', `${id}.txt`).length > 0, `LICENSES/${id}.txt must exist`);
  }
});

test('layout: footer and JSON-LD read the same resolved licence; no literal licence left', () => {
  const layout = read('_layouts', 'default.html');
  assert.match(layout, /assign license_id = page\.license \| default: (source_page\.license \| default: )?site\.data\.licenses\.default/);
  assert.match(layout, /assign license = site\.data\.licenses\.licenses\[license_id\]/);
  assert.match(layout, /"license": \{\{ license\.url \| jsonify \}\}/);
  assert.match(layout, /<a href="\{\{ license\.url \}\}" rel="license">\{\{ license\.name \}\}<\/a>/);
  assert.doesNotMatch(layout, /"license": "https:/);
  assert.doesNotMatch(layout, /rel="license">CC BY/);
});

test('pages: a declared licence is a known key (no inferred or free-text licences)', () => {
  const files = execFileSync('git', ['ls-files', '*.md', '*.html'], { cwd: REPO_ROOT, encoding: 'utf8' })
    .split('\n').filter((f) => f && !f.startsWith('tools/') && !f.startsWith('node_modules/'));
  for (const f of files) {
    const raw = read(f);
    if (!raw.startsWith('---')) continue;
    const fm = raw.slice(3, raw.indexOf('\n---', 3));
    const m = fm.match(/^license:\s*(\S+)\s*$/m);
    if (m) assert.ok(L.licenses[m[1].replace(/^["']|["']$/g, '')], `${f}: unknown licence ${m[1]}`);
  }
});
