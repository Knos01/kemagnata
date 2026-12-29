# AD-022: Public repository without personal data

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: C-002; QA-003
- Related ODs / experiments / step: Step 1
- Affected components: cross-cutting
- Supersedes / superseded by: none

## Context and forces

The owner wants the code public from the first day and nothing sensitive in it, visit
dates above all.

## Options

The first option is the selected one.

- **Public code, private data.**
- Private repository first: a later opening would need a history review.

## Decision and rationale

The repository holds code, documents and invented examples. Real places, reviews,
photos, exports, secrets, the secret link and the deployed address stay out. Commits use
the GitHub noreply address.

## Consequences

- Ignore rules help but do not replace reading the diff before every push.
- Issues, pull requests and screenshots are public too.

## Acceptance or resolution

Chosen by the project owner on 2026-12-29 in the agent conversation.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
