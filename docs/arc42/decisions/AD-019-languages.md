# AD-019: Italian interface, English repository

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: C-005
- Related ODs / experiments / step: Step 1
- Affected components: cross-cutting
- Supersedes / superseded by: none

## Context and forces

The owner and most guests read Italian. The foundation asks for English technical
documents.

## Options

The first option is the selected one.

- **Italian pages, English code and documents.**
- Two interface languages: more text to maintain without a request for it.

## Decision and rationale

Interface text is written directly in the components, without a translation library.

## Consequences

- A second language later requires extracting the text.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
