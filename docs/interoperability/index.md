---
title: Referencing an Agent Manifest from A2A and OASF
description: "How an A2A 1.0.1 Agent Card or an OASF 1.1.0 record can point to an Agent Manifest v1.0 declaration by URL and SHA-256: field mapping, complete examples and a reproducible check."
permalink: /docs/interoperability/
---

# Referencing an Agent Manifest from A2A and OASF

> **Status: experimental, non-normative example.** This page does not describe an official integration with A2A or OASF. Their maintainers have not endorsed it, and it does not show adoption by anyone. The A2A extension URI and the OASF annotation keys used below are illustrative and are not registered anywhere. The findings apply only to the versions and schemas listed here, not to either format in general.

An A2A Agent Card and an OASF record describe an agent: its name, its version, its provider and how to reach it. An Agent Manifest records what the agent's operator commits to before any interaction: forbidden actions, autonomy, risk, data handling, who can stop the agent, and how its actions can be reconstructed. The three formats overlap only on a few identity fields.

The examples below do not copy the declaration into either format. They **reference it by URL and SHA-256**, so that the declaration stays a single document that its operator maintains.

## Versions examined

| Format | Version | Schema used | Notes |
|---|---|---|---|
| Agent Manifest | v1.0 | [`spec/v1.0/schema.json`](../../spec/v1.0/schema.json) | Normative |
| A2A Agent Card | 1.0.1 | [`a2a.json`](https://a2a-protocol.org/v1.0.1/spec/a2a.json) (SHA-256 `ba4b702b…d8dd` when retrieved on 2026-12-14) | The JSON Schema is derived from, and subordinate to, the normative `a2a.proto` |
| OASF record | 1.1.0 | [`objects/record`](https://schema.oasf.outshift.com/schema/1.1.0/objects/record) (JSON Schema draft-07) | The bytes served can differ between retrievals in the order of `oneOf` items, which does not change what the schema accepts |

## Field mapping

**D** = direct (same meaning; the value can be copied) · **P** = partial (related, but the meaning, type or scope differs) · **—** = no native equivalent in the examined version

| Agent Manifest v1.0 | A2A Agent Card 1.0.1 | | OASF record 1.1.0 | | Note |
|---|---|---|---|---|---|
| `agent_name` | `name` | D | `name` | D | |
| `agent_version` | `version` | D | `version` | D | |
| `manifest_version` | — | — | — | — | OASF `schema_version` is the OASF version |
| `agent_id` | — | — | — | — | Neither has an operator-declared stable identifier |
| `owner` | `provider.organization` (+ `url`) | P | `authors[]` | P | A2A names an organization only. In OASF, "authors" does not mean the responsible operator |
| `purpose.description` | `description` | P | `description` | P | Free text. In Agent Manifest it states the purpose; in the others it describes the agent |
| `purpose.primary_code` | — | — | `domains[]` / `skills[]` | P | OASF uses a closed taxonomy, which is not a purpose code |
| `capabilities[]` (optional) | `skills[]` | P | `skills[]` | P | A2A skills are invocable and structured; OASF skills come from a closed taxonomy |
| `forbidden_actions` | — | — | — | — | No field for what the agent will not do |
| `autonomy` | — | — | — | — | |
| `risk_profile` | — | — | — | — | |
| `data_handling` | — | — | — | — | |
| `stopping_authority` | — | — | — | — | |
| `audit_surface` | — | — | — | — | OASF observability modules describe telemetry, not whether actions can be reconstructed |
| `contact` | — | — | — | — | A2A `provider.url` is a website, not a contact channel |
| `language` | — | — | — | — | A2A `defaultInputModes` are media types, not natural languages |
| reference to the declaration (URL + SHA-256) | `capabilities.extensions[]` with `required: false` | P | `annotations` (string → string) | P | The only slot each examined schema leaves open. Neither format interprets or verifies it |

Both examined schemas set `additionalProperties: false` at the top level, so a new top-level field is rejected. That is why the reference sits in the extension list (A2A) and in the annotations (OASF).

## Complete examples

Both examples reference the published example declaration [`examples/payment-execution-agent.json`](https://agent-manifest-spec.org/examples/payment-execution-agent.json), SHA-256 `c7ed5995371eda851a124c1b0a6ae585d5621ba209cab7ee36a54ebe9fdaf6c6`. The agent, the operator and the `example.com` addresses are fictitious.

- A2A Agent Card: [`a2a-agent-card.json`](./a2a-agent-card.json)
- OASF record: [`oasf-record.json`](./oasf-record.json)

The A2A reference is a declarative extension. It must not be marked `required`, because nothing in A2A acts on it:

```json
"capabilities": {
  "extensions": [{
    "uri": "https://agent-manifest-spec.org/ext/a2a/declaration-reference/v0",
    "required": false,
    "params": {
      "declaration_url": "https://agent-manifest-spec.org/examples/payment-execution-agent.json",
      "sha256": "c7ed5995371eda851a124c1b0a6ae585d5621ba209cab7ee36a54ebe9fdaf6c6",
      "manifest_version": "1.0",
      "agent_id": "example.payment.execution.agent"
    }
  }]
}
```

The OASF reference uses string annotations with a domain prefix:

```json
"annotations": {
  "agent-manifest-spec.org/declaration_url": "https://agent-manifest-spec.org/examples/payment-execution-agent.json",
  "agent-manifest-spec.org/declaration_sha256": "c7ed5995371eda851a124c1b0a6ae585d5621ba209cab7ee36a54ebe9fdaf6c6",
  "agent-manifest-spec.org/manifest_version": "1.0",
  "agent-manifest-spec.org/agent_id": "example.payment.execution.agent"
}
```

## Reproducing the check

Requirements: Node.js 18 or later. In an empty directory, download [`validate.mjs`](./validate.mjs) and the two example files, then run:

```sh
npm install ajv@8 ajv-formats@3
node validate.mjs
```

The script downloads the two published schemas and the referenced declaration, and then:

1. validates both examples;
2. checks that the declaration's SHA-256 matches the value in both examples;
3. confirms that five deliberately broken copies are rejected.

The declaration itself can be checked with `npx @agent-manifest/cli validate payment-execution-agent.json` (see the [CLI](../cli/)).

**Result on 2026-12-14** (ajv 8.20.0, ajv-formats 3.0.1, Node.js 25):

```
PASS  A2A Agent Card example: valid
PASS  OASF record example: valid
PASS  declaration sha256 c7ed5995…f6c6 matches both examples: valid
PASS  negative: A2A card with a new top-level field: invalid
PASS  negative: A2A card without skills: invalid
PASS  negative: OASF record without skills: invalid
PASS  negative: OASF record with a new top-level field: invalid
PASS  negative: OASF record with a non-string annotation: invalid
```

The CLI reports `Valid Agent Manifest (schema 1.0)` for the declaration.

## Limitations

1. **Schema validity only.** No A2A or OASF tool reads, follows or verifies the reference, so no functional interoperability with any third party is shown.
2. **A2A:** the JSON Schema is derived and non-normative. The script resolves its per-message `$ref`s in memory by matching definition titles; references it cannot resolve stay permissive. It checks the proto's REQUIRED fields separately. No official A2A validator was used, and the official SDKs examined (a2a-js 1.3.0, a2a-python 1.4.1) do not validate a complete Agent Card.
3. **OASF:** only the published JSON Schema was used, not an OASF server or directory tool. A registered OASF schema extension would be the formal route; none exists for Agent Manifest.
4. The `agent-manifest-spec.org/…` annotation keys and the extension URI follow a domain-prefix convention, but neither is registered with A2A, OASF or anyone else.
5. The hash identifies the bytes retrieved. It does not authenticate the publisher, and it does not show that the declaration is accurate or current.
6. Both formats may add fields in later versions. Re-run the check against the version you use.

See also: [How Agent Manifest relates to A2A, MCP, agents.json, OASF, and Agent Spec](../comparison.md) · [Consuming a manifest](../consume/) · [Recording the declaration you relied on](../record/)
