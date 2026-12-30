# AD-029: A toy world in 3D, drawn with the same map library

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: project owner for the direction, agent for the means
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-006, FR-012
- Related ODs / experiments / step: Step 1
- Affected components: `web`
- Supersedes / superseded by: replaces the `positron` style of
  [AD-012](AD-012-maplibre-and-openfreemap.md) and the flat markers of
  [AD-018](AD-018-visual-direction.md); the rest of both records stays valid.
  Flight times, borders and plates changed by [AD-031](AD-031-lighter-map-with-names.md);
  colours and background by [AD-037](AD-037-playful-modern-look.md)

## Context and forces

The owner asked for a 3D and playful map. It must stay free, light and usable on a phone.

## Options

The first option is the selected one.

- **MapLibre with an own style**: globe and raised buildings are already in the library, and
  OpenFreeMap has the building heights. No new dependency.
- Three.js with 3D models: more freedom, but a second engine and models to download.
- CesiumJS or Google photorealistic tiles: realistic rather than playful, heavier, and with keys or
  billing.

## Decision and rationale

The world is a globe on a yellow checked tablecloth. Colours are flat, and buildings look like sugar
cubes. Each place is a plate on a stick, with a dish chosen from the cuisine. Opening a place flies
down to it; going back returns to the previous view. "Sorprendimi" opens a random visible place.

## Consequences

- Dishes are emoji, so they look different on each system and cost no download.
- Our style must follow changes in the OpenFreeMap data, which `positron` followed for us.
- Raised buildings ask more of the graphics chip. Old phones have not been tried.
- With reduced motion the camera jumps instead of flying, and plates do not move.
- While choosing a position the map is seen from above, so that a tap is precise.

## Acceptance or resolution

The owner asked for "a 3D and playful map" on 2026-12-30. The agent chose the means and the look
under the owner's delegation; the owner can change them with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
