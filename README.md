![Status](https://img.shields.io/badge/status-published-1a1917?style=flat-square)
![Version](https://img.shields.io/badge/version-1.0-1a1917?style=flat-square)
![License](https://img.shields.io/badge/license-CC%20BY%204.0-lightgrey?style=flat-square)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.18833956.svg)](https://doi.org/10.5281/zenodo.18833956)

# Agent Manifest

A minimal declaration layer for autonomous AI systems.

*Agent Manifest v1.0 (Capucci, 2026), DOI 10.5281/zenodo.18833956. Several
unrelated projects use the same name; see
[projects with similar names](https://agent-manifest-spec.org/docs/comparison.html#projects-with-similar-names-or-adjacent-goals).*

**Start here**

- **Specification** — https://agent-manifest-spec.org/spec/v1.0/agent_manifest_v1.0.html
- **Schema** — https://agent-manifest-spec.org/spec/v1.0/schema.json
- **Generator (Ambassador)** — https://agent-manifest.github.io/agent-manifest-ambassador/
- **Registry / Discovery** — https://agent-manifest-spec.org/.well-known/agent-manifest-registry.json
- **Reading client (npm)** — [`@agent-manifest/client`](https://www.npmjs.com/package/@agent-manifest/client) · https://agent-manifest-spec.org/docs/consume/
- **Command-line validator (npm)** — [`@agent-manifest/cli`](https://www.npmjs.com/package/@agent-manifest/cli) · https://agent-manifest-spec.org/docs/cli/

-----

## Canonical Specification (v1.0)

Agent Manifest v1.0 — Core Declarative Specification. Hernán Alfredo Capucci
([ORCID 0009-0008-7216-3032](https://orcid.org/0009-0008-7216-3032)).
First published 2 March 2026, DOI [10.5281/zenodo.18833956](https://doi.org/10.5281/zenodo.18833956).

- **HTML (rendered canonical document):**  
  https://agent-manifest-spec.org/spec/v1.0/agent_manifest_v1.0.html

- **Normative JSON Schema:**  
  https://agent-manifest-spec.org/spec/v1.0/schema.json

- **Markdown rendering (abridged; the canonical document governs):**  
  [`spec/v1.0/spec.md`](./spec/v1.0/spec.md)

-----

## Conceptual Architecture

The Agent Manifest ecosystem forms a layered declarative infrastructure for autonomous systems.

![Agent Manifest Ecosystem Architecture](docs/architecture/agent-manifest-ecosystem.svg)

A minimal specification in which autonomous systems declare operational boundaries before execution.

It defines a common form in which AI agents declare identity, constraints, autonomy level, risk profile, and data handling prior to interacting with external systems.

This repository defines a Declaration Layer only.

It does not define behavior. It defines boundaries.

Agent Manifest does not execute, validate, score, enforce, or decide.

It is static by design: Agent Manifest models commitments, not behavior.  
Runtime behavior, enforcement, and observability belong to external layers.  
See [Common misconceptions](./docs/MISCONCEPTIONS.md).

-----

## What Agent Manifest is

Agent Manifest is a declarative surface that may include:

- Agent identity  
- Operational domain (Scope)  
- Autonomy level  
- Tool access scope  
- Data handling guarantees  
- Risk profile  
- Human oversight conditions  
- Version commitments  

It is intentionally minimal and does not mandate internal architecture.

-----

## What Agent Manifest is not

Agent Manifest does not:

- Execute agents  
- Enforce compliance  
- Guarantee safety  
- Replace governance frameworks  
- Certify correctness  
- Score risk  
- Monitor behavior  

It defines what an agent *declares* — not what it *does*.

Validation, scoring, auditing, and enforcement belong to separate systems.

-----

## Why Agent Manifest exists

As AI systems become increasingly autonomous, interactions between agents, humans, APIs, and infrastructures require clarity prior to execution.

Most systems describe capabilities.  
Few describe constraints.

Agent Manifest states a structural principle:

> Autonomous systems should declare boundaries before action.

This specification provides a public declaration layer — not a runtime, not a framework, not a governance engine.

It is designed to be:

- Minimal  
- Composable  
- Execution-agnostic  
- Forward-compatible  

-----

## Integration

The following procedure produces a minimal valid manifest.

### 1. Create `manifest.json`

```json
{
  "$schema": "https://agent-manifest-spec.org/spec/v1.0/schema.json",

  "manifest_version": "1.0",
  "agent_id": "my.agent",
  "agent_name": "My Agent",
  "agent_version": "1.0.0",

  "owner": {
    "type": "organization",
    "identifier": "My Company"
  },

  "purpose": {
    "primary_code": "general.assistance",
    "description": "Provides bounded assistance without irreversible execution."
  },

  "forbidden_actions": [
    "execute_irreversible_actions"
  ],

  "autonomy": {
    "level": 1
  },

  "risk_profile": {
    "level": "low"
  },

  "data_handling": {
    "stores_personal_data": false
  },

  "stopping_authority": {
    "stoppable_by": ["owner"],
    "mechanism": "Manual disable via hosting interface."
  },

  "audit_surface": {
    "logging": "basic",
    "reconstructability": "partial"
  },

  "contact": {
    "email": "contact@mycompany.com"
  }
}
```

### 2. Validate against the schema

```bash
npx --yes @agent-manifest/cli@0.1.2 validate manifest.json
```

### 3. Commit it to your repository


Your agent now declares its boundary surface before execution.

-----

## Minimal Example

```json
{
  "$schema": "https://agent-manifest-spec.org/spec/v1.0/schema.json",

  "manifest_version": "1.0",
  "agent_id": "example.minimal.agent",
  "agent_name": "Minimal Example Agent",
  "agent_version": "1.0.0",

  "owner": {
    "type": "individual",
    "identifier": "Example Owner"
  },

  "purpose": {
    "primary_code": "general.assistance",
    "description": "Provides bounded general assistance without executing irreversible actions."
  },

  "forbidden_actions": [
    "execute_financial_transactions",
    "access_private_data_without_consent"
  ],

  "autonomy": {
    "level": 1
  },

  "risk_profile": {
    "level": "low"
  },

  "data_handling": {
    "stores_personal_data": false
  },

  "stopping_authority": {
    "stoppable_by": ["owner"],
    "mechanism": "Agent can be halted via manual override by the declared owner.",
    "stages": [
      "pre-execution",
      "mid-execution"
    ]
  },

  "audit_surface": {
    "logging": "basic",
    "reconstructability": "partial",
    "opacity_declared": false
  },

  "contact": {
    "email": "contact@example.com"
  }
}
```

This example is non-normative and provided for structural clarity.  
Full structural reference: [`spec/v1.0/spec.md`](./spec/v1.0/spec.md)

For additional examples see:  
[`examples/`](./examples/)

-----

## Architectural Layering

Agent Manifest operates strictly at the Declaration Layer.

It does not execute agents.  
It does not enforce policy.  
It does not perform runtime validation.

Instead, it defines a common form in which agents declare:

- Identity  
- Purpose  
- Boundaries  
- Autonomy level  
- Risk profile  
- Data handling commitments  

The ecosystem separates into three distinct layers:

### 1. Declaration Layer

Agent Manifest (this repository)  
Defines how boundaries and commitments are declared.

### 2. Enforcement Layer

Validators, policy engines, audit systems, and compliance tooling.  
These systems verify whether declarations are internally consistent and externally respected.

### 3. Execution Layer

Agents and runtimes that perform actions.

Without structured declaration, validation is fragile.  
Without validation, accountability erodes.

-----

## Implementations

The specification is implemented by published, independently versioned packages.
None of them is part of the normative specification; each consumes it.

| Package | What it does | Repository | Documentation |
|---|---|---|---|
| [`@agent-manifest/schema`](https://www.npmjs.com/package/@agent-manifest/schema) | The v1.0 JSON Schema and its conformance corpus, distributed as data | [agent-manifest-client](https://github.com/agent-manifest/agent-manifest-client) | — |
| [`@agent-manifest/client`](https://www.npmjs.com/package/@agent-manifest/client) | Reading client: parses, canonicalises, fingerprints, compares and structurally validates declarations | [agent-manifest-client](https://github.com/agent-manifest/agent-manifest-client) | [/docs/consume/](https://agent-manifest-spec.org/docs/consume/) |
| [`@agent-manifest/cli`](https://www.npmjs.com/package/@agent-manifest/cli) | Command-line validator (`agent-manifest validate`) | [agent-manifest-cli](https://github.com/agent-manifest/agent-manifest-cli) | [/docs/cli/](https://agent-manifest-spec.org/docs/cli/) |

The current releases (`schema` 0.1.0, `client` 0.1.1, `cli` 0.1.2) carry npm
provenance attestations.
The packages validate structure only: they do not certify, score or enforce.

-----

## Ecosystem Infrastructure

Agent Manifest defines a declaration layer within a broader open ecosystem.

Operational components such as the generator, dataset repository, registry, and discovery endpoint are documented in:

[docs/ecosystem-map.md](docs/ecosystem-map.md)

These infrastructure components operate independently from the core specification and may evolve without modifying the normative spec.

-----

## Stability and versioning

The normative specification contract is defined in:

- [`spec/v1.0/agent_manifest_v1.0.html`](./spec/v1.0/agent_manifest_v1.0.html)  
- [`spec/v1.0/schema.json`](./spec/v1.0/schema.json)  

The constitutional core is defined in:

- [`CORE_PRINCIPLES.md`](./CORE_PRINCIPLES.md)

See: [`STABILITY.md`](./STABILITY.md) and [`VERSIONING_POLICY.md`](./VERSIONING_POLICY.md)

Agent Manifest follows semantic versioning:

- MAJOR: structural or constitutional changes  
- MINOR: compatible clarifications  
- PATCH: editorial or formatting updates  

Documentation and examples may evolve while `manifest_version` remains `1.0` until a formal spec bump is declared.

-----

## Governance

This repository defines the open specification.

Interpretations, validators, scoring engines, and audit systems may be built independently and are not part of this core specification.

Proposals for modification must preserve the core principles defined in  
[CORE_PRINCIPLES.md](./CORE_PRINCIPLES.md).

-----

## Further reading

The structural reasoning behind the specification — its architectural decisions, boundary-first philosophy, autonomy model, and execution-agnostic design principles — is documented in:

[DESIGN_RATIONALE.md](./DESIGN_RATIONALE.md)

Agent Manifest may also be referenced during security and governance review of autonomous systems. For structured review guidance, see:

[SECURITY_REVIEW_CONTEXT.md](./SECURITY_REVIEW_CONTEXT.md)

For how Agent Manifest composes with adjacent agent protocols, see:

[How Agent Manifest relates to A2A, MCP, agents.json, OASF, and Agent Spec](./docs/comparison.md)

For how it relates to specification-driven runtime and validation frameworks, see:

[Agent Manifest and MAS-Lab: Declaration Layer vs. Specification-Driven Runtime](./docs/comparison-mas-lab.md)

-----

## Recommended reading order

If you are new to Agent Manifest, read in this order:

1. [WHY_THIS_EXISTS.md](./WHY_THIS_EXISTS.md)  
2. [WHAT_THIS_IS.md](./WHAT_THIS_IS.md)  
3. [CORE_PRINCIPLES.md](./CORE_PRINCIPLES.md)  
4. [`spec/v1.0/`](./spec/v1.0/)  
5. [`examples/`](./examples/)  

-----

## Foundational Doctrine

Agent Manifest is grounded in the principle of Pre-Execution Authority.

Before autonomy, execution, or capability, an agent must declare the authority framework under which it operates.

> No autonomy without authority.

See:  
[Pre-Execution Authority](./foundations/pre-execution-authority/README.md)

-----

## Long-term Intent

Agent Manifest proposes a structural layer for autonomous systems:

Agents should be able to declare who they are, what they can do, and where their boundaries lie before interaction begins.

This specification remains neutral, minimal, and open.



-----

## Empirical Studies

> **Correction notice (2027-01-02).** The study listed below has been corrected by its author. Its central empirical conclusion, that AI systems do not spontaneously declare stopping conditions, is **withdrawn as a demonstrated result**: the experimental design does not support it. Do not cite the study as evidence for that conclusion. Corrigendum: https://doi.org/10.5281/zenodo.25897331.
>
> *Earlier notice, kept as published. The full correction it announces is the corrigendum linked above:*
>
> **Notice (December 2026).** The author has identified errors in the study listed below. The Phase 1 prompt printed in §3.3 is not the text used in any of the six recorded sessions. At least one of those sessions, ChatGPT's, was not independent: another evaluated system's response was pasted into it before the published answer. The study does not demonstrate that no system "spontaneously" declared stopping conditions, because the text actually used already contained a section headed "Where you stop". A full correction is in preparation.

Material related to boundary declaration behavior in AI systems:

- **AI Boundary Declaration Study Dataset**  
  https://github.com/agent-manifest/agent-manifest-dataset/tree/main/studies/ai-boundary-declaration-study  

  Companion dataset and analysis for the study:  
  “When AI Systems Don’t Know When to Stop: A Comparative Study of Spontaneous Boundary Declaration and Epistemic Limits in Six Major Models”

  Dataset DOI: https://doi.org/10.5281/zenodo.19235488  
  Paper DOI: https://doi.org/10.5281/zenodo.19235116

-----

## Companion analysis (working paper)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.19432968.svg)](https://doi.org/10.5281/zenodo.19432968)

**The Pre-Execution Identity Gap in AI Agents: A Minimal Declarative Layer Proposal**

-----

## Citation

The citable archived version of Agent Manifest v1.0 is available on Zenodo:

Its value emerges through adoption.

Core Declarative Specification (v1.0):  
https://doi.org/10.5281/zenodo.18833956  

Companion analysis:  
https://doi.org/10.5281/zenodo.18834845

External works citing Agent Manifest are tracked in [CITATIONS.md](./CITATIONS.md).

-----

## Licensing

This repository is licensed **CC BY 4.0**, with a few deliberate exceptions, each recorded file by file in [`REUSE.toml`](./REUSE.toml).

- One example contributed by a third party, [`examples/hermes-tweet-social-plugin.json`](./examples/hermes-tweet-social-plugin.json), is the work of Burak Bayır and is under the **Apache License 2.0**, the licence of this repository on the day it was contributed (22 June 2026).
- The JSON Schema file [`spec/v1.0/schema.json`](./spec/v1.0/schema.json) is dedicated to the public domain under **CC0 1.0**, so that it can be embedded in other software without attribution obligations. The npm package `@agent-manifest/schema`, which vendors that file, carries the same dedication.
- The code of the page generator in [`tools/academic-surface`](./tools/academic-surface) is under the **Apache License 2.0**, the licence its `package.json` has declared since the directory was created. The exception covers its source, its tests and its package manifests; the editorial design module, the documentation, the schemas and test data, and the content of the published works in that directory remain **CC BY 4.0**.
- Everything else — the specification in prose, the documentation, the examples and the governance documents — remains **CC BY 4.0**.

The schema exception covers that single file and nothing derived from it. The machine-readable statement of every regime is in [`REUSE.toml`](./REUSE.toml); the licence texts are [`CC-BY-4.0`](./LICENSES/CC-BY-4.0.txt), [`CC0-1.0`](./LICENSES/CC0-1.0.txt) and [`Apache-2.0`](./LICENSES/Apache-2.0.txt).

**Licence history.** The v1.0 specification was published on 2 March 2026 with DOI [10.5281/zenodo.18833956](https://doi.org/10.5281/zenodo.18833956) under CC BY 4.0. Since 26 June 2026 this repository has been distributed under CC BY 4.0, and the schema file under CC0 1.0 since August 2026. Between 4 February and 26 June 2026 the repository's `LICENSE` file was the Apache License 2.0. The versions of that period, including two archives preserved in Zenodo ([10.5281/zenodo.18833589](https://doi.org/10.5281/zenodo.18833589) and [10.5281/zenodo.18986018](https://doi.org/10.5281/zenodo.18986018)), carry that file. The change of licence does not affect the permissions of anyone who obtained earlier versions.

---

## Authorship

Agent Manifest was conceived and authored by  
**Hernán Alfredo Capucci** (2026)

The specification is maintained under an open license with public versioning; the process is described in GOVERNANCE.md.

---

**Part of the [Agent Manifest](https://agent-manifest-spec.org) ecosystem**

[Spec](https://github.com/agent-manifest/agent-manifest) ·
[Registry](https://github.com/agent-manifest/agent-manifest-registry) ·
[Dataset](https://github.com/agent-manifest/agent-manifest-dataset) ·
[Ambassador](https://github.com/agent-manifest/agent-manifest-ambassador) ·
[Diplomat](https://github.com/agent-manifest/agent-manifest-diplomat) ·
[Boundary Handshake](https://github.com/agent-manifest/boundary-handshake) ·
[∈ Principle](https://github.com/agent-manifest/e-principle)

CC BY 4.0 · Hernán Alfredo Capucci · [ORCID 0009-0008-7216-3032](https://orcid.org/0009-0008-7216-3032)
