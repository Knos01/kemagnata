# AD-008: Vite builds the pages, Wrangler runs the Worker

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: C-001
- Related ODs / experiments / step: Step 1
- Affected components: cross-cutting
- Supersedes / superseded by: none

## Context and forces

Version 2 of the Cloudflare Vite plugin requires the new `cf` tool and its configuration
format. Cloudflare asks for explicit approval before a project adopts `cf`.

## Options

The first option is the selected one.

- **Plain Vite plus Wrangler**: two small, supported tools.
- Cloudflare Vite plugin 2 and `cf`: faster reload, very new, needs an adoption
  decision.
- Plugin version 1: already superseded.

## Decision and rationale

`vite build` writes `dist/`; `wrangler dev` serves it with the API on one origin, as in
production.

## Consequences

- No hot reload. `pnpm dev:web` rebuilds the pages on every save.
- `cf` can be adopted later with its own migration command.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
