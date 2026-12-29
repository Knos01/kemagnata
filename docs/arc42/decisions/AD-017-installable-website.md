# AD-017: One responsive website, no store app

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-006
- Related ODs / experiments / step: Step 1
- Affected components: `web`
- Supersedes / superseded by: none

## Context and forces

The owner adds places both from a phone and from a computer.

## Options

The first option is the selected one.

- **A website that adapts and can be added to the home screen.**
- Native apps: store accounts, two more code bases.
- Full offline support: needs a synchronization design.

## Decision and rationale

On a phone the list slides over the map; on a computer they sit side by side. A web
manifest provides name and icon.

## Consequences

- Adding a place needs a connection.

## Acceptance or resolution

Chosen by the project owner on 2026-12-29 in the agent conversation.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
