# AD-021: pnpm, strict TypeScript, Prettier and GitHub Actions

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

Checks must be few, quick and the same locally and in CI.

## Options

The first option is the selected one.

- **Prettier, `tsc` and `svelte-check` in strict mode**: formatting and correctness.
- ESLint too: more configuration; strict types already find most defects here.
- TypeScript 7: not chosen until every tool in use is known to support it.

## Decision and rationale

TypeScript stays on 6.0. The lock file fixes versions. CI runs static checks, tests and
browser tests as parallel jobs, with actions pinned by commit and read-only permissions.

## Consequences

- CI never deploys and holds no Cloudflare secret.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
