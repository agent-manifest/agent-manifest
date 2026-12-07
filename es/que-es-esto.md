---
title: Qué es esto
description: El alcance de la especificación Agent Manifest, junto con lo que queda fuera de ella. Traducción informativa, no normativa.
section: Concepto
permalink: /es/que-es-esto/
lang: es
translation_of: WHAT_THIS_IS.md
source_sha256: 218d70064ce92e2fdda4bfa688cbe91615cf5677179e4810d71be7506dc1e800
source_reviewed: 2026-12-07
reviewed_by: Hernán Alfredo Capucci
---

# Qué es esto

Esto es **Agent Manifest** —una declaración estructurada que un agente publica
antes de actuar—, en su versión 1.0.

Es una capa de declaración y una especificación normativa.
No es un *framework*.
No es un producto.
No es un sistema de ejecución.

Define un límite declarativo mínimo para lo que un agente debe declarar antes de operar.

---

## Qué es

Agent Manifest es un documento público de referencia.

Existe para expresar:

- identidad
- intención
- alcance
- límites
- autonomía
- rendición de cuentas

Indica lo que un agente declara antes de operar.

La especificación central está en el directorio versionado `spec/`: el texto
normativo es [Agent Manifest v1.0](/spec/v1.0/agent_manifest_v1.0.html) (en
inglés), y su forma legible por máquinas es el
[JSON Schema](/spec/v1.0/schema.json). El vocabulario gobernado está en
[Terminology](/TERMINOLOGY.html) y las restricciones que se mantienen en toda la
serie v1.x, en [Core principles](/CORE_PRINCIPLES.html); ambos documentos están
en inglés.

No prescribe comportamiento en tiempo de ejecución.
No impone cumplimiento.
No depende de ninguna pila tecnológica específica.

---

## Qué no es

No es:

- un *framework* de implementación
- un protocolo de ejecución
- una oferta comercial
- una propuesta de negocio
- un documento de marketing

Los sistemas de ejecución, los mecanismos para hacer cumplir las reglas y las
herramientas operativas quedan deliberadamente fuera del alcance de la
especificación central.

Pueden existir implementaciones, pero son estructuralmente independientes de la
capa de declaración.

---

## Cómo usarlo

Puede:

- leerlo
- referenciarlo
- criticarlo
- extenderlo

No necesita permiso.

Si este documento influye en cómo diseña, gobierna o razona sobre agentes, esa
influencia es voluntaria.

La adopción no implica respaldo de quienes lo mantienen.

---

## Nota final

Agent Manifest busca estabilidad estructural, no expansión perpetua.

Está pensado como una capa fundacional:
mínima, declarativa y versionada.

---

## Para seguir leyendo (en inglés)

- [Specification v1.0](/spec/v1.0/agent_manifest_v1.0.html): el texto normativo.
- [JSON Schema](/spec/v1.0/schema.json): la forma legible por máquinas.
- [Examples](/examples/): declaraciones que cubren el conjunto de campos declarados.
- [Command-line interface (CLI)](/docs/cli/): cómo validar una declaración contra el esquema.
- [Why this exists](/WHY_THIS_EXISTS.html): el problema que aborda la capa.
- [Relation to adjacent specifications](/docs/comparison.html): su lugar junto a A2A, MCP, agents.json, OASF y Agent Spec.
- [Governance](/GOVERNANCE.html): custodia del proyecto y fuente de verdad.
- [Contact](/contact/): cómo comunicarse con quien mantiene el proyecto.
