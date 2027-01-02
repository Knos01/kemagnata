# AD-041: Strict limits on what guests can send

- Decision status: accepted
- Implementation status: planned
- Date: 2027-01-02
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-023; C-001
- Related ODs / experiments / step: Step 4
- Affected components: `worker`, `database`
- Supersedes / superseded by: none

## Context and forces

Without accounts, whoever has the link could send hundreds of messages. The owner asked for a strict
limit.

## Options

The first option is the selected one.

- **Fixed limits in the Worker.**
- A captcha: one more external service in the page.
- Accounts: excluded by [AD-002](AD-002-secret-link-access.md).

## Decision and rationale

Suggestions and opinions share these limits: 2 a minute for each connection, 20 a day in total, 30
unread at most, and 300 characters for each sentence. Beyond a limit nothing is saved, and the page
says to try again later.

## Consequences

- One person can use up the daily limit for everybody. The owner can then change the secret link.
- Cloudflare documents its rate limiting binding as approximate and separate for each location, so the
  daily and unread limits are counted in the database.
- Its documentation does not say whether the free plan includes that binding; check it before use.
- No address of a guest is stored.

## Acceptance or resolution

Chosen by the project owner on 2027-01-02, in four rounds of questions in the agent conversation.

## Implementation and evidence

Not implemented. Planned in [Step 4](../../roadmap/step-4-places-to-try-and-contributions.md).
