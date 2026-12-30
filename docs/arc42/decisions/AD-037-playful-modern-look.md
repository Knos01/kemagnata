# AD-037: Playful and modern: grape, lime, tabs, dishes and cards

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: project owner for the design, agent for the details
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-006, FR-007, FR-016, FR-018; QA-004
- Related ODs / experiments / step: Step 1
- Affected components: `web`
- Supersedes / superseded by: replaces the colours and the menu-like list of
  [AD-018](AD-018-visual-direction.md), the colours and the tablecloth of
  [AD-029](AD-029-toy-world-in-3d.md), and the collapsed panel of
  [AD-034](AD-034-passport.md). Extends the views of
  [AD-026](AD-026-views-in-browser-history.md).

## Context and forces

The owner disliked the checked tablecloth and found the side panel scattered and hard to navigate:
search, filters, passport, tastes and list were stacked in one column. The owner asked for a playful
but modern look with new colours, and for alternatives to compare.

## Options

A throwaway prototype showed three alternatives for each of six sections inside the real page. It is
kept on the local branch `prototype/menu`. The owner's choice comes first.

| Section | Chosen | Not chosen |
| --- | --- | --- |
| Colours | Grape and lime | Tomato and mint; mint and pink |
| Background | Starry night | Sky; plain |
| Menu | Tabs, one thing at a time | Large map with a tray; from the city to the place |
| Filters | Dishes to tap | Pills; a sentence to complete |
| List | Cards | Compact rows; grouped by city |
| Place | Divided in parts | Poster; receipt |

## Decision and rationale

- Three tabs stay at the bottom: "Posti", "Passaporto", and "Gusti" for guests or "Gestisci" for the
  owner. Each is one history step from the list, so the phone's Back button returns there.
- Cuisines are dishes to tap. They are counted among the places that pass the other filters, so none
  leads to an empty list. The other filters stay in a closed part that names what is chosen.
- A place has a fixed bar with directions, sharing and editing. For the owner it is divided into
  review, visits and photos, and private part. Hidden parts keep what is being written.
- The owner changes the verdict with one tap on the open place, because many imported places wait for
  one. The page says at once who can see the place. The verdict is saved alone, so a page opened
  long ago cannot bring old texts back.
- "Gusti" asks about every shared place: the filters belong to "Posti".
- The fonts do not change.

## Consequences

- Adding a place takes one more tap, through "Gestisci".
- An entry of the passport clears the other filters and opens the list.
- The first photo of each place is loaded when its card comes into view.
- A tap on "Consigliato" publishes the place without a confirmation. A second tap takes it back.
- On a phone the panel still scrolls over the map, and the tabs stay fixed.
- Contrast was considered but not audited.

## Acceptance or resolution

On 2026-12-30 the owner tried the prototype and chose set A with the dishes and the cards.
Later that day, after using the site, the owner preferred the starry night to the sky of set A.

## Implementation and evidence

Implemented in Step 1. Covered by `tests/e2e/tabs.spec.ts`, `tests/e2e/passport.spec.ts` and
`tests/unit/passport.test.ts`.
