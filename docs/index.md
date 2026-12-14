---
title: Documentation
description: Operational and architectural documentation for the Agent Manifest specification, covering registration, the ecosystem, and positioning.
permalink: /docs/
---

# Documentation

Operational and architectural documentation for the Agent Manifest specification.

The normative specification is the
[HTML edition](../spec/v1.0/agent_manifest_v1.0.html), accompanied by
[`spec/v1.0/schema.json`](../spec/v1.0/schema.json). An abridged
[Markdown rendering](../spec/v1.0/spec.md) is available; the canonical
specification governs where the two differ.

## Architecture
- [Architecture](./ARCHITECTURE.md) — internal architectural constraints of the specification.

## Operational flow
- [Operational architecture](./architecture/system-flow.md) — pipeline from manifest generation to discovery.

## Registration
- [How to register an agent](./how-to-register.md) — step-by-step registration guide.
- [Registration demo](./registration-demo.md) — end-to-end example.

## Consuming
- [Consuming a manifest](./consume/) — the path from not knowing what this is to one decision in your software taking a different branch because it read a declaration. Four minimal worked examples.
- [Recording the declaration you relied on](./record/) — an informative practice for relying parties: what to keep at the moment of reliance, and what that record does and does not show.

## Tooling
- [Command-line interface (CLI)](./cli/) — the Agent Manifest CLI: the command-line validator for v1.0 declarations. Package `@agent-manifest/cli`, command `agent-manifest`.

## Ecosystem
- [Ecosystem map](./ecosystem-map.md) — repositories and their roles.

## Misconceptions
- [Common misconceptions](./MISCONCEPTIONS.md) — clarifications of recurring misunderstandings.

## Positioning
- [How Agent Manifest relates to A2A, MCP, agents.json, OASF, and Agent Spec](./comparison.md) — where Agent Manifest sits beside adjacent agent protocols, authorization, and provider-side policy.
- [Agent Manifest and MAS-Lab](./comparison-mas-lab.md) — declaration layer vs. specification-driven runtime.
- [Referencing an Agent Manifest from A2A and OASF](./interoperability/) — experimental, non-normative: field mapping (direct, partial, none), complete examples and a reproducible schema check for A2A 1.0.1 and OASF 1.1.0.

## Reference documents
- [Requirements index (v1.0)](../requirements/v1.0/) — every normative statement of the v1.0 specification, who it binds, and whether a manifest alone can decide it.
- [Foundations](../foundations/) — pre-execution authority, [incident analysis of architectural gap patterns](../foundations/INCIDENT_ANALYSIS.md) and the Declarative Integrity Framework.
- [Evaluations](../evaluations/) — self-applied Declarative Integrity Framework examples ([summary](../evaluations/DIF_EVALUATION_COMINT_minimal-example.md), [extended](../evaluations/DIF_EVALUATION_EXTENDED_minimal-example.md)).

## Specification
- [Specification (HTML — canonical)](../spec/v1.0/agent_manifest_v1.0.html)
- [JSON Schema](../spec/v1.0/schema.json)
- [Specification (Markdown rendering)](../spec/v1.0/spec.md)
