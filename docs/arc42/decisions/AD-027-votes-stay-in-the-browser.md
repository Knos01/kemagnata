# AD-027: Guest votes stay in the guest's browser

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-011
- Related ODs / experiments / step: Step 1, OD-007
- Affected components: `web`
- Supersedes / superseded by: extended by
  [AD-040](AD-040-friends-send-suggestions-and-opinions.md): a guest can choose to send an opinion

## Context and forces

The owner wants to know with whom they share tastes, and to give each guest personal suggestions.
Votes of other people are personal data, and guests have no account.

## Options

The first option is the selected one.

- **A. Votes in the browser of each guest**: no account and no data about other people.
- B. Votes on the server with a nickname and a personal link: the owner sees them, and guests can
  be compared with each other. Needs a notice and a way to delete them.
- C. A full social app with accounts, email and moderation: another product, probably not free.

## Decision and rationale

The owner chose A first, with B as the possible next stage. The stack was checked for this feature
and stays as it is: A needs nothing from the server. B would fit in D1; C would need real accounts
and an email service.

## Consequences

- The owner cannot see the votes. They are lost with the browser data and do not follow a guest to
  another device.
- Votes are stored by place id, which exists already in every guest answer.
- Moving to B can offer to send the votes already given, with the guest's consent.

## Acceptance or resolution

The owner chose option A on 2026-12-30, after reading the three options.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
