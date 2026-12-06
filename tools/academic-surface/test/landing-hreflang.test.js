// P-8 (audit 2026-07-25, R-04): the validator requires reciprocal web.hreflang
// for translated Works (ASV-WEB-004), and the landing generator must render it.

import test from 'node:test';
import assert from 'node:assert/strict';
import { toLandingHTML } from '../src/landing.js';
import { load, clone } from './helpers.js';

const pair = load('valid/translation-pair.json');
const [en, es] = pair.works;

const links = (html) => [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], m[2]]);

test('an English Work with a Spanish translation lists itself and the translation', () => {
  assert.deepEqual(links(toLandingHTML(en)), [
    ['en', 'https://agent-manifest-spec.org/works/a-fictitious-work-en/'],
    ['es', 'https://agent-manifest-spec.org/works/a-fictitious-work-es/']
  ]);
});

test('the pair is reciprocal: both editions emit the same set', () => {
  const sort = (l) => [...l].sort((a, b) => a[0].localeCompare(b[0]));
  assert.deepEqual(sort(links(toLandingHTML(en))), sort(links(toLandingHTML(es))));
});

test('each edition stays self-canonical', () => {
  assert.match(toLandingHTML(en), /<link rel="canonical" href="https:\/\/agent-manifest-spec\.org\/works\/a-fictitious-work-en\/">/);
  assert.match(toLandingHTML(es), /<link rel="canonical" href="https:\/\/agent-manifest-spec\.org\/works\/a-fictitious-work-es\/">/);
});

test('a Work without translations emits no hreflang at all', () => {
  const solo = clone(en);
  delete solo.web.hreflang;
  assert.deepEqual(links(toLandingHTML(solo)), []);
});
