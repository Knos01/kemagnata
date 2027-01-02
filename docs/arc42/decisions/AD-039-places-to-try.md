# AD-039: The owner keeps a private list of places to try

- Decision status: accepted
- Implementation status: planned
- Date: 2027-01-02
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-019
- Related ODs / experiments / step: Step 4
- Affected components: `worker`, `web`, `database`, `shared`
- Supersedes / superseded by: none

## Context and forces

A place is, by definition, somewhere the owner ate. The owner also wants to remember places they have
not tried yet, found by themselves or suggested by a friend.

## Options

The first option is the selected one.

- **One private list, "Da provare", separate from the verdicts.**
- Reuse "to judge": it already means "I ate there and have not decided".
- Show the list to guests: it could be read as a recommendation.

## Decision and rationale

A place to try has a name, a position and optional details, and remembers who proposed it: the owner
or the signature of a friend. Guests never receive the list, nor a hint that it exists. With the first
visit the entry becomes a place "to judge", and from then on the verdict rules of
[AD-004](AD-004-verdicts-and-visibility.md) apply.

## Consequences

- Places to try never count in the passport or in the taste comparison.
- The owner's own map needs a different sign for them, and a way to show or hide them.
- Every guest answer must be tested against this new kind of hidden data (QA-001).

## Acceptance or resolution

Chosen by the project owner on 2027-01-02, in four rounds of questions in the agent conversation.

## Implementation and evidence

Not implemented. Planned in [Step 4](../../roadmap/step-4-places-to-try-and-contributions.md).
