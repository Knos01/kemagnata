# AD-002: Guests enter with a secret link

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-001, FR-002; QA-001
- Related ODs / experiments / step: Step 1
- Affected components: `worker`, `web`
- Supersedes / superseded by: extended by
  [AD-040](AD-040-friends-send-suggestions-and-opinions.md): guests can also send messages

## Context and forces

Friends should open the map without an account, but it must not be a public website.

## Options

The first option is the selected one.

- **One long random link**, hidden from search engines.
- Link plus password: safer against forwarding, less convenient.
- Public website: anyone could find it.

## Decision and rationale

The link is `/s/<token>`. The token is a Worker secret with 256 random bits, compared in
constant time. A wrong token gets the same 404 as an unknown page. Pages and API answers
carry `noindex`, and `no-referrer` keeps the link from reaching other sites.

## Consequences

- Anyone who receives the link can forward it. Changing `SHARE_TOKEN` revokes it for
  everybody.
- The token is part of the URL, so request logs stay disabled in `wrangler.jsonc`.
- Per-friend links are not possible without a new decision.

## Acceptance or resolution

Chosen by the project owner on 2026-12-29 in the agent conversation.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
