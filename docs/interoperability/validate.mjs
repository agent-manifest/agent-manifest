// Reproduces the checks described on /docs/interoperability/.
// Requires Node.js 18+ and two packages:  npm install ajv@8 ajv-formats@3
// Usage (from this directory):             node validate.mjs
// It downloads the published schemas and the referenced declaration, validates
// the two examples, checks the declaration hash, and confirms that deliberately
// broken copies are rejected. It is not a complete validation of either format.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import Ajv from 'ajv';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const A2A_SCHEMA = 'https://a2a-protocol.org/v1.0.1/spec/a2a.json';
const OASF_SCHEMA = 'https://schema.oasf.outshift.com/schema/1.1.0/objects/record';
const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: HTTP ${r.status}`); return r; };
const local = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const clone = (o) => JSON.parse(JSON.stringify(o));
let failures = 0;
const report = (label, ok, expected = true) => { const pass = ok === expected; if (!pass) failures++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}: ${ok ? 'valid' : 'invalid'}`); };

// --- A2A 1.0.1. The JSON Schema is derived from the normative a2a.proto. Its
// $refs name per-message files that the bundle does not contain, so they are
// resolved in memory by matching each message name to a definition title.
// References that cannot be resolved stay permissive. The proto's REQUIRED
// fields are checked separately, because the derived schema does not enforce them.
const bundle = await (await get(A2A_SCHEMA)).json();
const byTitle = {};
for (const [k, d] of Object.entries(bundle.definitions)) byTitle[(d.title ?? k).replace(/\s+/g, '').toLowerCase()] = k;
const fix = (n) => Array.isArray(n) ? n.map(fix) : n && typeof n === 'object'
  ? Object.fromEntries(Object.entries(n).filter(([k]) => k !== '$schema').map(([k, v]) => {
      if (k === '$ref' && typeof v === 'string' && v.endsWith('.jsonschema.json')) {
        const t = byTitle[v.replace(/\.jsonschema\.json$/, '').split('.').pop().toLowerCase()];
        return t ? [k, '#/definitions/' + encodeURIComponent(t)] : ['$comment', 'unresolved ' + v];
      }
      return [k, fix(v)];
    }))
  : n;
const ajv20 = new Ajv2020({ allErrors: true, strict: false, logger: false }); addFormats(ajv20);
const vA2a = ajv20.compile({ definitions: fix(bundle.definitions), $ref: '#/definitions/Agent%20Card' });
const REQUIRED = { card: ['name', 'description', 'supportedInterfaces', 'version', 'capabilities', 'defaultInputModes', 'defaultOutputModes', 'skills'],
  iface: ['url', 'protocolBinding', 'protocolVersion'], provider: ['url', 'organization'], skill: ['id', 'name', 'description', 'tags'] };
const protoRequired = (c) => REQUIRED.card.every((k) => c[k] !== undefined)
  && (c.supportedInterfaces ?? []).every((i) => REQUIRED.iface.every((k) => i[k] !== undefined))
  && (!c.provider || REQUIRED.provider.every((k) => c.provider[k] !== undefined))
  && (c.skills ?? []).every((s) => REQUIRED.skill.every((k) => s[k] !== undefined));
const a2aOk = (c) => vA2a(c) && protoRequired(c);

// --- OASF 1.1.0 record (JSON Schema, draft-07).
const ajv7 = new Ajv({ allErrors: true, strict: false, logger: false }); addFormats(ajv7);
const vOasf = ajv7.compile(await (await get(OASF_SCHEMA)).json());

const card = local('./a2a-agent-card.json');
const record = local('./oasf-record.json');
report('A2A Agent Card example', a2aOk(card));
report('OASF record example', vOasf(record));

// --- The referenced declaration: the hash must match the bytes served.
const ext = card.capabilities.extensions[0].params;
const bytes = Buffer.from(await (await get(ext.declaration_url)).arrayBuffer());
const sha = createHash('sha256').update(bytes).digest('hex');
report(`declaration sha256 ${sha} matches both examples`, sha === ext.sha256 && sha === record.annotations['agent-manifest-spec.org/declaration_sha256']);

// --- Negative controls: each broken copy must be rejected.
const n1 = clone(card); n1.agentManifest = { url: ext.declaration_url };            // new top-level field
const n2 = clone(card); delete n2.skills;                                           // proto REQUIRED field missing
const n3 = clone(record); delete n3.skills;                                         // required field missing
const n4 = clone(record); n4.agent_manifest = { url: ext.declaration_url };         // new top-level field
const n5 = clone(record); n5.annotations['agent-manifest-spec.org/forbidden_actions'] = ['a']; // non-string annotation
report('negative: A2A card with a new top-level field', a2aOk(n1), false);
report('negative: A2A card without skills', a2aOk(n2), false);
report('negative: OASF record without skills', vOasf(n3), false);
report('negative: OASF record with a new top-level field', vOasf(n4), false);
report('negative: OASF record with a non-string annotation', vOasf(n5), false);

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks as expected.');
process.exitCode = failures ? 1 : 0;
