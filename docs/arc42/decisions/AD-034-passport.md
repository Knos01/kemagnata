# AD-034: A passport computed in the browser

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-006, FR-007, FR-016
- Related ODs / experiments / step: Step 1
- Affected components: `web`
- Supersedes / superseded by: its place in the page changed by
  [AD-037](AD-037-playful-modern-look.md); the counts stay valid

## Context and forces

The list does not show at a glance how far the places reach or what kind of food prevails. A guest
must not learn that hidden places exist ([AD-004](AD-004-verdicts-and-visibility.md)).

## Options

The first option is the selected one.

- **A collapsed panel computed in the browser** from the places already received, whose entries
  work as filters.
- Totals computed by the Worker: a new answer for guests, with a risk of counting hidden places.
- A separate statistics page: one more view, far from the list it should narrow.

## Decision and rationale

"Passaporto" counts places, cities and countries, and shows the five most frequent cuisines, cities
and countries, with the rest one tap away. Tapping an entry sets the filter that already exists,
and tapping it again clears it. Names that differ only in case or accents are one entry, in their
most common spelling, so the country, city and cuisine filters now ignore case and accents too.
Empty fields are not counted.

## Consequences

- The counts of a guest cover recommended places only. The owner sees higher numbers.
- Cities with the same name in two countries count as one, as in the city filter.
- "ramen" and "ramen giapponese" stay two cuisines.
- Choosing a city outside the chosen country removes the country, and the other way round. Other
  combinations can give an empty list, which the page explains.
- The panel stays open while the reader visits places, and closes when the page is reloaded.

## Acceptance or resolution

On 2026-12-30 the owner asked the agents to think of features and add them. The agent chose this
one and its details. The owner has not reviewed them individually and can reverse them with a
superseding record.

## Implementation and evidence

Implemented in Step 1. Covered by `tests/unit/passport.test.ts` and `tests/e2e/passport.spec.ts`.
