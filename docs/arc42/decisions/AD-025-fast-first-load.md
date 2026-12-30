# AD-025: The list appears before the map; unchanging files stay cached

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-006, QA-005
- Related ODs / experiments / step: Step 1
- Affected components: `web`, `worker`
- Supersedes / superseded by: none

## Context and forces

The owner wants a fast site. MapLibre was about nine tenths of the JavaScript, and nothing
appeared until all of it had arrived. Cloudflare asks browsers to check static files again at
every visit unless told otherwise.

## Options

The first option is the selected one.

- **Load the map separately and cache unchanging files.**
- Replace MapLibre with Leaflet: lighter, but needs image tiles or a plugin for the current map.
- Two photo sizes: saves more data, but adds storage and code. Possible later.

## Decision and rationale

The list needs about 30 KB of compressed JavaScript instead of 295 KB; the map arrives alongside.
Files with a hash in their name are cached for a year; an address that matches no file is an error
instead of the app page, so that a browser never keeps a wrong file. Photos are reduced to 1200
pixels instead of 1600, which changes a detail of [AD-016](AD-016-photo-pipeline.md).

A draft of this record also cached photos for seven days. A second review showed that private
photos then survived logout. Guests keep the one hour accepted in
[AD-004](AD-004-verdicts-and-visibility.md), and the owner's photos are never cached.

## Consequences

- If the map cannot load, the list still works and says so.
- The owner downloads photos again at each opening.
- The guest query reads only recommended places, which also keeps private text out of it.
- Clustered markers are postponed until a real phone is slow with many places.

## Acceptance or resolution

Decided by the agent on 2026-12-29 after a three-agent review, under the owner's
delegation of the same day. The owner has not reviewed this choice individually and can
reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
