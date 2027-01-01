---
title: Recording the declaration you relied on
description: "An informative practice for relying parties: keep a record of which Agent Manifest content was retrieved (URL, retrieval time, SHA-256 of the bytes, and the declared version fields), and what such a record does and does not show."
permalink: /docs/record/
---

# Recording the declaration you relied on

This page is **informative**. It describes a practice that a relying party may
follow. It adds no requirement to Agent Manifest v1.0 and does not change the
specification or its schema.

## The problem

An organisation that consults another organisation's Agent Manifest before
letting an agent act may later need to show *which content it retrieved, and
when*.
Declarations can change, move or disappear. If the only record is "we checked
the manifest", the content itself cannot be identified later.

## A minimal record

At the moment of reliance, keep:

| Item | Example | Purpose |
|---|---|---|
| URL consulted | `https://example.org/.well-known/agent-manifest.json` | where the content was retrieved from |
| Retrieval time (UTC) | `2026-12-10T14:05:00Z` | when it was retrieved |
| SHA-256 of the exact bytes received | `sha256sum manifest.json` | identifies the content that was retrieved |
| `manifest_version` | `"1.0"` | the specification and schema version the declaration says it follows |
| `agent_id` and `agent_version` | as declared | the agent and the version the declaration says it describes |
| Structural check result (optional) | `agent-manifest validate manifest.json` | whether the content matched the v1.0 schema when checked |

Keep a copy of the bytes if your retention policy allows it. Without a copy, the
hash is useful only if identical content is still available, was kept by someone
else, or can be reproduced.

## What the record shows, and what it does not

The record **identifies the content it describes**: given the same bytes, anyone
can recompute the hash and confirm that they match. Matching SHA-256 hashes
provide strong evidence that two sets of bytes are identical. They do not show
where the bytes came from or when they were retrieved: the URL and the time in
this record are the relying party's own statement.

It does **not**, on its own:

- show that anyone read the content, or that it was used to decide;
- reconstruct the decision: who decided, when, what other evidence was weighed
  and which policy applied belong in the relying party's own decision record,
  which can refer to the hash recorded here;
- prove who published the content, or that the publisher is who it claims to be;
- prove that the statements in the declaration are true;
- prove that this was the version in force at any other time;
- authorize the agent, or show that any limit was enforced.

Those questions belong to other layers: authentication, attestation, audit and
enforcement. A declaration is a claim made in advance. It can be compared with
other evidence when such evidence exists.

## Notes

- `manifest_version` names the specification version a declaration follows. It
  is not an identifier of the declaration itself; v1.0 defines no such
  identifier or hash.
- The structural check performed by the command-line validator is structural
  only. It does not score, certify or verify any declared statement.

See also: [Consuming a manifest](../consume/) · [Command-line interface](../cli/) ·
[Common misconceptions](../MISCONCEPTIONS.md).
