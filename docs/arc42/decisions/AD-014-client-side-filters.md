# AD-014: Search and filters run in the browser

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-007
- Related ODs / experiments / step: Step 1
- Affected components: `web`, `shared`
- Supersedes / superseded by: none

## Context and forces

A personal collection has hundreds of places, not millions.

## Options

The first option is the selected one.

- **Load all visible places once and filter in the browser**: instant and simple.
- Filter in SQL: a request for every change.
- Free-form questions with AI: needs a paid service; postponed by the owner.

## Decision and rationale

The filter is a pure function in `src/shared/filters.ts`. Text search ignores accents
and needs every word. Vegan options also satisfy the vegetarian filter.

## Consequences

- Revisit above a few thousand places, or if markers become slow.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
