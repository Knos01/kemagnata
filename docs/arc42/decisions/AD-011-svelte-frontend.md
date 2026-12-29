# AD-011: Svelte for the pages, without SvelteKit

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-006
- Related ODs / experiments / step: Step 1
- Affected components: `web`
- Supersedes / superseded by: none

## Context and forces

The interface has a map, a list, a detail and a form, on two addresses.

## Options

The first option is the selected one.

- **Svelte 5**: little code, scoped reactivity, small output.
- React: more common, more boilerplate here.
- SvelteKit: adds server rendering and routing that a private map does not need.

## Decision and rationale

A single page chooses guest or owner mode from the address. Styles live in one plain CSS
file.

## Consequences

- Without JavaScript the site shows nothing; a map needs it anyway.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
