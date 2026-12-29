# AD-009: One package in TypeScript with three source folders

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: none
- Related ODs / experiments / step: Step 1
- Affected components: cross-cutting
- Supersedes / superseded by: none

## Context and forces

One person maintains the project, and the API and the pages share the same data shapes.

## Options

The first option is the selected one.

- **One package** with `src/worker`, `src/web` and `src/shared`.
- A monorepo with several packages: more setup without a benefit at this size.
- A Go backend as in other projects: it would not run on the chosen platform.

## Decision and rationale

`src/shared` holds rules without I/O and is used by both sides. `worker` and `web` never
import each other.

## Consequences

- A change of data shape fails type checking on both sides at once.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
