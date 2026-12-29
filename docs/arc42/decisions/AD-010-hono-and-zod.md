# AD-010: Hono for the API, Zod for validation

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: none
- Related ODs / experiments / step: Step 1
- Affected components: `worker`, `shared`
- Supersedes / superseded by: none

## Context and forces

About fifteen routes need cookies, body limits, cross-site protection and input checks.

## Options

The first option is the selected one.

- **Hono and Zod**: small, made for Workers, widely known.
- No framework: rewrites security-sensitive details by hand.
- An ORM as well: unnecessary for three tables.

## Decision and rationale

Hono handles routing. Zod schemas in `src/shared` define valid input. SQL stays explicit
in `src/worker/store.ts`, always with bound parameters.

## Consequences

- Two runtime dependencies on the server.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
