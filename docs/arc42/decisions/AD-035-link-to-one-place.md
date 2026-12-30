# AD-035: A link to one place, named after the "#"

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-001, FR-002, FR-017; QA-001
- Related ODs / experiments / step: Step 1
- Affected components: `web`
- Supersedes / superseded by: supersedes in part
  [AD-026](AD-026-views-in-browser-history.md): a place can now be linked

## Context and forces

Advice is often about one place, but the secret link opens the whole map.

## Options

The first option is the selected one.

- **The secret link followed by `#posto=<id>`**: browsers do not send the part after `#` to the
  server, and nothing changes in the Worker.
- A path such as `/s/<token>/<id>`: the server would receive which place is opened.
- A separate link for each place, without access to the others: safer to forward, but it needs new
  tokens, storage and an owner decision.

## Decision and rationale

"Condividi questo posto" opens the share menu of the device, or copies the link where there is none.
Guests share from their own secret link. The owner shares the guest link, never the owner address,
and only for recommended places. A place opened from a link keeps its address, so reloading keeps it open. Opening a place inside the
app still does not change the address, which avoids needless requests for the page icon.
The list is always one step behind the place. An id that is not among the received places gives
one message, the same for hidden, deleted and invented places. If an active filter would hide the
linked place, the filters are cleared.

## Consequences

- Whoever receives the link to one place can see all recommended places
  ([AD-002](AD-002-secret-link-access.md)).
- Changing the token breaks these links too. Changing the verdict hides the place.
- The browser history of a guest names the places opened from links.
- Reloading a place opened inside the app still leads to the list.
- Some browsers skip history entries that a page adds before any tap. There, the phone's Back button
  pressed right after opening a link may leave the page; "Tutti i posti" always works.
- If the owner's link cannot be shared because its request took too long, it is kept in memory
  until the next attempt or the logout. It is never shown or logged.

## Acceptance or resolution

On 2026-12-30 the owner asked the agents to think of features and add them. The agent chose this
one and its details. The owner has not reviewed them individually and can reverse them with a
superseding record.

## Implementation and evidence

Implemented in Step 1. Covered by `tests/unit/place-link.test.ts` and `tests/e2e/share.spec.ts`.
