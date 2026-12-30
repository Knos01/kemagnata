# AD-033: "Voglio andarci" marks stay in the guest's browser

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-015
- Related ODs / experiments / step: Step 1
- Affected components: `web`, `shared`
- Supersedes / superseded by: none

## Context and forces

The owner asked the agent to think of features and add them. A guest who finds an interesting place
has no way to find it again later. Guests have no account, and what they want to try is personal.

## Options

The first option is the selected one.

- **Keep the marks in the browser, like the votes**
  ([AD-027](AD-027-votes-stay-in-the-browser.md)): no account and no data about other people.
- Keep them on the server: they would follow the guest to another device, but need an identity, a
  notice and a way to delete them. The same question is open for votes as
  [OD-007](../../open-decisions.md).
- Put them in the address: easy to move, but the secret link would grow with personal choices.

## Decision and rationale

A flag beside each place and a button in the detail mark a place to try. "Solo dove voglio andare"
narrows list and map to the marked places and combines with every other filter. It has its own
button, so "Togli i filtri" leaves it as it is. The page says that the marks stay on this device.
The owner sees neither the buttons nor the marks.

Marks are independent of votes: a guest can want to go back to a place they liked.

## Consequences

- The marks are lost with the browser data and do not follow a guest to another device. Without
  browser storage they last until the page closes.
- Marks are stored by place id. A place that is no longer shared is not counted or shown, but its id
  stays in the browser, so the mark returns if the place is shared again.
- Two tabs stay in step. While the list is narrowed, removing a mark removes the row and the plate
  at once, also when it is done from the open place.

## Acceptance or resolution

On 2026-12-30 the owner asked the agent to think of features and add them. The agent chose this
feature and its details under that delegation. The owner has not reviewed it individually and can
reverse it with a superseding record.

## Implementation and evidence

The rules are in `src/shared/wishes.ts` and `src/shared/filters.ts`, the storage in
`src/web/wishes.ts`. Tests: `tests/unit/wishes.test.ts`, `tests/unit/filters.test.ts` and
`tests/e2e/wishlist.spec.ts`, which also checks that marking sends nothing to the site.
