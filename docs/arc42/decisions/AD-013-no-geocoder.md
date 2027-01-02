# AD-013: Positions without an address search service

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-003
- Related ODs / experiments / step: Step 1
- Affected components: `web`, `shared`
- Supersedes / superseded by: to be replaced in part by
  [AD-042](AD-042-search-places-by-name.md), once implemented

## Context and forces

Every place needs coordinates. The public Nominatim service forbids autocomplete and
restricts use in software generated with AI tools.

## Options

The first option is the selected one.

- **Tap the map, use the phone position, or paste a Maps link or coordinates.**
- Public Nominatim: free, but its policy does not fit this project.
- A commercial geocoder: needs an account and a key.

## Decision and rationale

Coordinates are read from the pasted text in the browser, without a network call. City
and country are typed, with suggestions from existing places.

## Consequences

- Short `maps.app.goo.gl` links do not contain a position; the form explains how to get
  the full link.
- A search box can be added later with a provider chosen by the owner.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
