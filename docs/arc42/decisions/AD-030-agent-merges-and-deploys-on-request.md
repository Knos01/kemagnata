# AD-030: The agent merges and deploys when the owner asks

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: C-003
- Related ODs / experiments / step: OD-003; Step 1
- Affected components: none
- Supersedes / superseded by: supersedes the part of
  [AD-024](AD-024-delivery-authority.md) that reserves merges, deployments, cloud resources and
  production secrets for the owner; the pull request rule stays valid

## Context and forces

AD-024 kept merges and deployments with the owner. The owner prefers not to do them by hand.

## Options

The first option is the selected one.

- **The agent merges and deploys when the owner asks**, after the checks and a separate review.
- The owner does both by hand: the previous rule.
- The agent does both on its own initiative: not requested.

## Decision and rationale

A request to merge or deploy covers the changes under discussion, not later ones. A deployment
includes creating the database, the photo bucket and the production secrets. Purchases, and
signing in to Cloudflare, stay with the owner.

## Consequences

- The owner may accept a change without reading its code. The checks and the review carry more weight.
- The production secrets are created on the owner's computer, in the ignored `.private/` folder. The
  agent never prints or commits them.

## Acceptance or resolution

Chosen by the project owner on 2026-12-30 in the agent conversation.

## Implementation and evidence

In use since Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
