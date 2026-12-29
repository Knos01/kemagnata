# AD-004: Three verdicts; only recommended places are shared

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-004
- Related ODs / experiments / step: Step 1
- Affected components: `worker`, `web`, `database`
- Supersedes / superseded by: none

## Context and forces

The owner wants to remember disappointing places without publishing them.

## Options

The first option is the selected one.

- **Recommended is shared; not convinced and to judge are owner-only.**
- Share negative opinions too: the owner's first idea, later narrowed.
- Derive the recommendation from stars: mixes two different judgements.

## Decision and rationale

`recommended`, `not_convinced` and `to_judge` are explicit owner choices. A new place
starts as `to_judge`. The Worker filters places and photos; the browser never receives
hidden ones.

## Consequences

- A forgotten verdict keeps a place private, which is the safe direction.
- Changing a verdict hides the place at once. A browser may keep a photo it already
  loaded for up to one hour.

## Acceptance or resolution

Chosen by the project owner on 2026-12-29 in the agent conversation.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
