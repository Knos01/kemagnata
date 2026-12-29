# AD-015: Three tables, labels as JSON, random ids

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-003, FR-008
- Related ODs / experiments / step: Step 1
- Affected components: `database`, `worker`
- Supersedes / superseded by: none

## Context and forces

A place has several visits and photos. Occasions and tags are only read together with
their place.

## Options

The first option is the selected one.

- **`places`, `visits`, `photos`, with labels in JSON columns.**
- Separate label tables: useful only when the database does the filtering.
- Everything in one JSON document: loses constraints and safe partial updates.

## Decision and rationale

A place has one verdict and any number of visits. A photo belongs to a place and
optionally to a visit. Ids are random UUIDs, because sequential or time-based ids would
hint at when something was added.

## Consequences

- Changing the schema needs a new numbered file in `migrations/`; applied files are
  never edited.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
