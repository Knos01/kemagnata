# AD-005: Visit dates never leave the owner view

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-005; QA-001
- Related ODs / experiments / step: Step 1
- Affected components: `worker`, `web`, `database`, `photo-store`
- Supersedes / superseded by: none

## Context and forces

Visit dates reveal where a person was and when.

## Options

The first option is the selected one.

- **Show only "visited recently"** when the latest visit is less than six months old.
- Show month and year: proposed first, rejected by the owner.
- Show nothing: loses a useful hint about how current a review is.

## Decision and rationale

The Worker computes the flag with Rome calendar dates and sends only true or false. The
guest answer lists its fields one by one, and a test compares it for exact equality.
Place ids are random and no creation dates are stored. Photo answers carry no upload
date.

## Consequences

- Residual limit: someone who checks the link every day can notice when the label
  appears or disappears and infer an approximate date.
- Dates written inside a public review are published; the owner controls that text.

## Acceptance or resolution

Chosen by the project owner on 2026-12-29 in the agent conversation.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
