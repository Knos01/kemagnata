# AD-012: MapLibre with OpenFreeMap tiles

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-006; C-001
- Related ODs / experiments / step: Step 1
- Affected components: `web`
- Supersedes / superseded by: partly superseded by [AD-029](AD-029-toy-world-in-3d.md)

## Context and forces

A world map must be free and must not depend on Google's terms.

## Options

The first option is the selected one.

- **MapLibre and OpenFreeMap**: open source, no key, no account.
- Google Maps: needs billing, and its EU terms restrict showing Places content on maps.
- Self-hosted tiles: independent, but tens of gigabytes to store.

## Decision and rationale

Use the quiet `positron` style so that markers stand out. Attribution is always present.

## Consequences

- OpenFreeMap is a donation-funded service without a guarantee. If it stops, the list
  still works and one URL changes the provider.
- OpenFreeMap receives visitors' IP addresses and the map areas they look at, never the
  secret link.
- "Usa dove sono ora" moves the map there, so OpenFreeMap also sees that area. It happens only
  when the owner presses the button.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
