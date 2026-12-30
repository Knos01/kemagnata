# AD-024: Who approves, merges and deploys

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: C-003
- Related ODs / experiments / step: Step 1
- Affected components: none
- Supersedes / superseded by: merges, deployments, cloud resources and secrets superseded by
  [AD-030](AD-030-agent-merges-and-deploys-on-request.md)

## Context and forces

The owner delegated the work, while the foundation reserves merges and deployments for
the owner.

## Options

The first option is the selected one.

- **The agent prepares; the owner merges and deploys.**
- The agent also merges and deploys: would act on the owner's cloud account and secrets.

## Decision and rationale

The repository starts empty, so its first version goes straight to `main`: one commit
with the unchanged foundation and one with Kemagnata, up to the local part of Step 1.
Every later change arrives in a pull request. Only the owner merges, creates cloud
resources and handles production secrets.

## Consequences

- The first version was published without a review by the owner or by another agent.
- The first deployment needs a few manual steps, described in the runbook.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
