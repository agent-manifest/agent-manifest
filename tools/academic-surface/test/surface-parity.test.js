// Guards facts that the site states in more than one place.
//
// The command-line interface (CLI) version appears on /docs/cli/, on the home
// page and in llms.txt. A release that updates only some of those copies leaves
// the others stating an old version, and no other check would notice, because
// nothing else compares them.
//
// /docs/cli/ is the canonical page for the CLI, so it is the reference here. The
// test does not know which version is right; it only knows that the copies must
// agree, so a release updates every surface or none.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(HERE, '..', '..', '..');
const read = (...p) => readFileSync(join(REPO_ROOT, ...p), 'utf8');

const SEMVER = String.raw`(\d+\.\d+\.\d+)`;

// Each surface, and how it states the CLI version. A pattern that stops
// matching is itself a failure: a copy that can no longer be read cannot be
// checked, and skipping it silently would hide exactly the drift this test
// exists to catch.
const CLI_VERSION_SURFACES = [
  ['docs/cli/index.md (canonical)', ['docs', 'cli', 'index.md'], new RegExp(String.raw`^\| Version \| \[${SEMVER}\]`, 'm')],
  ['index.html status list', ['index.html'], new RegExp(String.raw`<code>@agent-manifest/cli</code> ${SEMVER}`)],
  ['llms.txt CLI block', ['llms.txt'], new RegExp(String.raw`^- Version:\s+${SEMVER}\s*$`, 'm')]
];

const versions = CLI_VERSION_SURFACES.map(([name, path, re]) => {
  const m = read(...path).match(re);
  return [name, m?.[1]];
});

for (const [name, version] of versions) {
  test(`CLI version is readable on ${name}`, () => {
    assert.ok(version, `${name}: the CLI version pattern no longer matches; update the pattern with the surface`);
  });
}

test('every surface states the same CLI version as /docs/cli/', () => {
  const [, canonical] = versions[0];
  const disagree = versions.filter(([, v]) => v !== canonical);
  assert.deepEqual(disagree, [], `CLI version drift; /docs/cli/ says ${canonical}`);
});
