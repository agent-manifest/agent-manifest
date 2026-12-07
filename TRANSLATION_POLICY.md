---
title: Translation policy
description: How informative translations of agent-manifest-spec.org pages are made, marked, licensed and maintained, and which texts always remain in English.
section: Governance
---

# Translation policy

Status: ratified by the steward on 2026-12-06. Applies to every page of
agent-manifest-spec.org published in a language other than English.

## 1. Authority

The English edition is the only authoritative text.
Every translation is informative and non-normative. Where a translation and the
English edition differ, the English edition prevails, and the difference is a
defect of the translation.

The normative specification is Agent Manifest v1.0 in English, as deposited
under DOI 10.5281/zenodo.18833956. No translation changes, extends or
interprets it.

## 2. What always remains in English

The following are kept in English, unchanged, permanently. They are never
translated and never replaced by a translation:

- the normative text of the specification (spec/) and its JSON Schema;
- TERMINOLOGY.md, the governed vocabulary;
- machine-readable contracts and representations: the schema, .well-known
  files, llms.txt, registry formats, citation representations of Works
  (works/*/cite.*), and the commands, options and output of the
  command-line interface (CLI);
- the historical records in nist-comment/, kept exactly as they were filed.

Explanatory documentation may receive informative translations, page by page,
under this policy.

An independent explanatory guide may be written in another language about any
of the texts listed above, including the specification and TERMINOLOGY.md. Such
a guide is a separate document, not a translation: it does not reproduce the
original as a translated text, it is marked as informative, it links the
English original, and it never stands in for it. Each guide requires a
recorded decision.

Operational tools (Ambassador, Diplomat, the CLI) keep an English interface
for now. This is a scope decision, not an omission.

## 3. The name

"Agent Manifest" is a proper name and is never translated, in any language or
context. A translated page glosses it on first mention, for example in
Spanish: "Agent Manifest — una declaración estructurada que un agente publica
antes de actuar".

When a Spanish text refers to an individual document rather than to the
project, it writes "una declaración Agent Manifest" (preferred) or "un
*manifest*" in italics. The word "manifiesto" is not used: it names a statement
of principles, a different thing, and collides with the Works type `manifesto`.

Other proper names of the project (Ambassador, Diplomat, Declaration Layer when
it names the project's layer) are not translated either.

## 4. Languages

Spanish is the only language of the pilot phase (section 9). This is not a
permanent limit: adding a language is a recorded decision, taken after the
pilot has been evaluated, and is noted in CHANGELOG.md.

## 5. How a translation is made

- A translation may be drafted with machine assistance. Every line is then
  reviewed by a human who reads both languages, against the English original,
  before publication. A translation without that review is never published:
  until `source_reviewed` and `reviewed_by` record it, the page carries
  `published: false`. An automated check is not a human review.
- The steward approves every translation before it is merged.

## 6. Licensing

A translation is an adaptation of its source. Before a page is translated, the
licence that applies to that source is determined from its provenance, its
version and the records that actually exist for it (repository history,
licence files, releases and deposit records), not from a notice alone. Any
discrepancy between a notice and those records is resolved and documented
before the page is translated. The licence so determined is recorded in the
pull request that adds the translation:

- the translated page carries the licence verified for its source, credits
  that page as its original, and states that it is a translation;
- material that the source reproduces under other terms (quotations,
  third-party text, figures or code) keeps its own terms in the translation;
- material dedicated to the public domain (such as the JSON Schema under
  CC0 1.0) is not re-licensed by being translated or quoted;
- a translation does not change the licence history of its source. Historical
  licences are preserved in full: releases published under Apache License 2.0,
  including the specification until 26 June 2026 and the Zenodo records
  deposited under that licence, remain under the terms they were published
  with.

A licence notice on a page is one of those records. It does not prevail on its
own: where it disagrees with the source's provenance, version or other records,
the discrepancy is resolved and documented as above before translating.

## 7. How a translation is marked

Each translated page:

- lives under /<lang>/ with a slug in its own language (for example
  /es/que-es-esto/) and is self-canonical;
- declares in its front matter `lang`, `translation_of` (the path of the
  English page), `source_sha256` (the hash of the English text it
  translates), and, once the human review of section 5 has been done,
  `source_reviewed` (the date of that review) and `reviewed_by` (who did it);
- shows a visible notice that it is an informative, non-normative
  translation, links the English original and states that the English
  edition prevails.

The English page declares nothing. The reciprocal hreflang links, the
x-default link, the sitemap alternates and the language link are generated
from the single `translation_of` declaration. Interface strings (the notices
and language names) live in one data file, `_data/i18n.yml`, with one entry per
language, so a new language adds an entry and does not change the layout. No
new Jekyll plugin is used for translations.

The language link, shown at the end of the page header, is the LanguageSwitch
component of the editorial charter
(tools/academic-surface/docs/EDITORIAL-SYSTEM-v2.1.md, Part IV and Appendix G):

- appears only on a page that has a published counterpart in another
  language, and links only to published editions; a translation marked
  `published: false` or withdrawn is never linked;
- names each language in that language (English, Español), as plain text;
- uses no flags, icons or buttons, and no element outside the editorial
  system;
- is an ordinary link inside a labelled navigation landmark, reachable by
  keyboard and announced by assistive technology with its language;
- wraps with the header on narrow screens and is hidden in print.

## 8. Keeping translations current

- An English page never depends on the immediate maintenance of a
  translation. Changing it never requires the translation to be updated.
- When the English text changes, the automated checks detect it (the
  translation's `source_sha256` no longer matches its source). Drift is
  recorded and shown, not repaired automatically.
- Recording the drift is required. The change that alters the English page
  adds one front matter key to the translation, `source_changed`: the date on
  which the drift was detected, which is not necessarily the date of the
  English change. It does not touch the translated text. The automated checks
  fail while a drifted translation lacks `source_changed`, and while a current
  one still carries it. What they enforce is the record and the notice, never
  an update of the translation.
- A translation that carries `source_changed` shows, on the page itself, a
  dated notice that the change to the English original was detected on that
  date, with a link to the current English text.
- A stale translation must be reviewed within 30 days of its
  `source_changed` date. The review ends in one of three decisions, recorded in
  CHANGELOG.md with its reason:
  1. update the translation and its `source_sha256`;
  2. keep it online with the stale notice, stating why and until when;
  3. withdraw it.
- A translation is never withdrawn automatically, and never because a date
  has passed: withdrawal is always a recorded decision. When one is withdrawn,
  its URL keeps resolving: the page is replaced by a short bridge page, built by
  the site's own layout, that says the translation was withdrawn and on what
  date, links the English original, and carries
  `<meta name="robots" content="noindex">`. The bridge page does not declare
  `translation_of`, so no hreflang link, sitemap alternate or language link
  points to it, and it is not listed in the sitemap.
- Withdrawing is done in the translation's own front matter: `translation_of`
  is replaced by `withdrawn_from` (the same English path) and `withdrawn_on`
  (the date of the decision) is added; the other keys stay as a record. The
  translated text is not deleted from the repository history.
- A withdrawn translation may be published again. Republishing restores
  `translation_of`, records a new human review (`source_reviewed` after the
  withdrawal date, `reviewed_by`) and the current `source_sha256`, and moves the
  withdrawal date to `previously_withdrawn` (one or more dates, separated by
  spaces), which is never removed.
- Every withdrawal and every republication is recorded in CHANGELOG.md with
  the page's URL, the date and the reason. The automated checks fail if a
  withdrawal in the front matter history, or the republication that followed
  it, has no CHANGELOG entry; if the history is not in chronological order; or
  if a withdrawal date that the page's file carried in its git history is
  missing from it.

## 9. Pilot phase

The pilot is a single pair: WHAT_THIS_IS.md and /es/que-es-esto/.
Further pages are translated only after at least 30 days of observation and a
recorded decision. The observation covers indexing, hreflang recognition and
change detection. Change detection may be shown by a real change to the
English page or by a controlled, reproducible test; public content is never
changed only to satisfy the observation period.

## 10. Contributions

Proposed translations and corrections are welcome as issues or pull requests.
They are accepted under the licence that applies to the page they translate
(section 6) and follow this policy.
