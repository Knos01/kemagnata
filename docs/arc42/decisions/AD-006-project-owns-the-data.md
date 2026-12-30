# AD-006: The project owns the data; Google Maps only feeds it

- Decision status: accepted
- Implementation status: planned
- Date: 2026-12-29
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-010
- Related ODs / experiments / step: Step 2
- Affected components: `database`
- Supersedes / superseded by: none

## Context and forces

Reviews already exist on Google Maps, but the owner wants to edit them freely.

## Options

The first option is the selected one.

- **Import once, then edit here.**
- Keep Maps as the source: edits here would be lost at the next import.
- Two-way sync: Google offers no suitable way to write reviews back.

## Decision and rationale

An import may add places. It never changes or deletes a place that is already in the
project. Edits here are not sent to Maps.

## Consequences

- Texts may differ from Maps, on purpose.
- Step 2 must define how an imported place is recognized the second time.

## Acceptance or resolution

Chosen by the project owner on 2026-12-29 in the agent conversation.

## Implementation and evidence

Implemented for reviews by [AD-036](AD-036-import-google-reviews.md). Photos are planned for
[Step 2](../../roadmap/step-2-google-maps-import.md).
