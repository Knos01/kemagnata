# AD-038: Open Google Maps on the place, not on its coordinates

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: project owner for the behaviour, agent for the means
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-006
- Related ODs / experiments / step: Step 1
- Affected components: `web`
- Supersedes / superseded by: none

## Context and forces

"Portami qui" opened Google Maps on a pair of numbers, which looks like a random point. The owner
wants the card of the place, with its name.

## Options

The first option is the selected one.

- **Search by name, city and country** with the documented Maps link: free, without a key.
- The number that Google gives to a place: exact, but only imported places have it, and guests do not
  receive it.
- Coordinates: always exact, but without a name.

## Decision and rationale

The link searches for name, city and country. A place without a city keeps the coordinates, because
its name alone could open another place.

## Consequences

- When the name differs from the one on Google, or a city has several places with that name, Maps can
  show a list of results, or another place.
- Following the link tells Google the name and the city instead of the position.

## Acceptance or resolution

Asked by the owner on 2026-12-30.

## Implementation and evidence

`mapsLink` in `src/web/place-link.ts`, covered by `tests/unit/place-link.test.ts` and
`tests/e2e/map.spec.ts`. What Google Maps shows was not checked automatically.
