# AD-032: "Vicino a me" sorts the list, and the position stays in the browser

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-014
- Related ODs / experiments / step: Step 1
- Affected components: `web`, `shared`
- Supersedes / superseded by: none

## Context and forces

The owner asked the agent to think of features and add them. Someone who is hungry in a city wants
to know which place is closest. A position is personal data, and the site must stay free.

## Options

The first option is the selected one.

- **Sort the visible list by straight-line distance in the browser**: no request, no service.
- Walking or driving distance: needs a routing service that receives the position.
- Move the map to the reader: the tile service would learn roughly where the reader is.
- Follow the position continuously: the list would move under the finger and use more battery.

## Decision and rationale

A button above the list, for guests and owner, asks for the position once and sorts the places that
pass the filters. Each row shows its distance. Pressing again returns to the normal order. The
position is kept only in the memory of the page: it is not sent, stored or logged, and the map does
not move.

The order survives opening a place and coming back. Leaving the list or pressing again before the
answer cancels the request, so a late answer changes nothing. A refusal, a timeout, a missing
position and an empty list each have their own message.

## Consequences

- Distances are as the crow flies, and the page says so. A river or a mountain can make the real way
  much longer.
- The position is not updated while walking: press twice to ask again. A position up to one minute
  old is accepted.
- When the device declares an error above one kilometre, the page says that distances are
  approximate.
- To find the position, the browser or the phone may use its own location service. That is outside
  the control of Kemagnata.

## Acceptance or resolution

On 2026-12-30 the owner asked the agent to think of features and add them. The agent chose this
feature and its details under that delegation. The owner has not reviewed it individually and can
reverse it with a superseding record.

## Implementation and evidence

The rules are in `src/shared/distance.ts` and the request in `src/web/nearby.svelte.ts`. Tests:
`tests/unit/distance.test.ts` and `tests/e2e/nearby.spec.ts`, which also checks that no request, storage
or cookie contains the position.
