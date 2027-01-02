# Architecture decision index

Every choice made so far has a record. `accepted (owner)` marks what the owner chose in
conversation; `accepted (agent)` marks what the agent chose under the owner's delegation
of 2026-12-29 and the owner has not reviewed one by one.

Copy [the ADR template](adr-template.md) to `AD-NNN-topic.md`, using the next
unused identifier, and add it below. Preserve identifiers across supersession.

| ID / record | Decision | Components | Decision status | Decide by | Implementation / evidence |
| --- | --- | --- | --- | --- | --- |
| [AD-001](AD-001-project-name.md) | Name: Kemagnata | none | accepted (owner) | not applicable | implemented |
| [AD-002](AD-002-secret-link-access.md) | Guests enter with a secret link | `worker`, `web` | accepted (owner) | not applicable | implemented |
| [AD-003](AD-003-owner-login.md) | Owner login: random passphrase and signed cookie | `worker`, `web` | accepted (agent) | not applicable | implemented |
| [AD-004](AD-004-verdicts-and-visibility.md) | Three verdicts; only recommended places are shared | `worker`, `web`, `database` | accepted (owner) | not applicable | implemented |
| [AD-005](AD-005-visit-date-privacy.md) | Visit dates never leave the owner view | `worker`, `web`, `database`, `photo-store` | accepted (owner) | not applicable | implemented |
| [AD-006](AD-006-project-owns-the-data.md) | The project owns the data; Google Maps only feeds it | `database` | accepted (owner) | not applicable | planned |
| [AD-007](AD-007-cloudflare-hosting.md) | Host on Cloudflare: Workers, D1 and R2 | `worker`, `database`, `photo-store` | accepted (owner) | not applicable | partial |
| [AD-008](AD-008-wrangler-without-vite-plugin.md) | Vite builds the pages, Wrangler runs the Worker | cross-cutting | accepted (agent) | not applicable | implemented |
| [AD-009](AD-009-single-typescript-package.md) | One package in TypeScript with three source folders | cross-cutting | accepted (agent) | not applicable | implemented |
| [AD-010](AD-010-hono-and-zod.md) | Hono for the API, Zod for validation | `worker`, `shared` | accepted (agent) | not applicable | implemented |
| [AD-011](AD-011-svelte-frontend.md) | Svelte for the pages, without SvelteKit | `web` | accepted (agent) | not applicable | implemented |
| [AD-012](AD-012-maplibre-and-openfreemap.md) | MapLibre with OpenFreeMap tiles | `web` | accepted (agent) | not applicable | implemented |
| [AD-013](AD-013-no-geocoder.md) | Positions without an address search service | `web`, `shared` | accepted (agent) | not applicable | implemented |
| [AD-014](AD-014-client-side-filters.md) | Search and filters run in the browser | `web`, `shared` | accepted (agent) | not applicable | implemented |
| [AD-015](AD-015-data-model.md) | Three tables, labels as JSON, random ids | `database`, `worker` | accepted (agent) | not applicable | implemented |
| [AD-016](AD-016-photo-pipeline.md) | Photos are redrawn in the browser and cleaned again by the Worker | `web`, `worker`, `photo-store` | accepted (agent) | not applicable | implemented |
| [AD-017](AD-017-installable-website.md) | One responsive website, no store app | `web` | accepted (owner) | not applicable | implemented |
| [AD-018](AD-018-visual-direction.md) | Look: enamel signs and blue-rimmed plates | `web` | accepted (agent) | not applicable | implemented |
| [AD-019](AD-019-languages.md) | Italian interface, English repository | cross-cutting | accepted (agent) | not applicable | implemented |
| [AD-020](AD-020-test-strategy.md) | Three test levels, with real local services | cross-cutting | accepted (agent) | not applicable | implemented |
| [AD-021](AD-021-toolchain-and-ci.md) | pnpm, strict TypeScript, Prettier and GitHub Actions | cross-cutting | accepted (agent) | not applicable | implemented |
| [AD-022](AD-022-public-repository-hygiene.md) | Public repository without personal data | cross-cutting | accepted (owner) | not applicable | implemented |
| [AD-023](AD-023-license.md) | MIT license | none | accepted (agent) | not applicable | implemented |
| [AD-024](AD-024-delivery-authority.md) | Who approves, merges and deploys | none | accepted (agent) | not applicable | implemented |
| [AD-025](AD-025-fast-first-load.md) | The list appears before the map; unchanging files stay cached | `web`, `worker` | accepted (agent) | not applicable | implemented |
| [AD-026](AD-026-views-in-browser-history.md) | Views are browser history entries, and a login can interrupt a form | `web` | accepted (agent) | not applicable | implemented |
| [AD-027](AD-027-votes-stay-in-the-browser.md) | Guest votes stay in the guest's browser | `web` | accepted (owner) | not applicable | implemented |
| [AD-028](AD-028-explainable-taste-score.md) | Suggestions come from a small score that explains itself | `web` | accepted (agent) | not applicable | implemented |
| [AD-029](AD-029-toy-world-in-3d.md) | A toy world in 3D, drawn with the same map library | `web` | accepted (owner and agent) | not applicable | implemented |
| [AD-030](AD-030-agent-merges-and-deploys-on-request.md) | The agent merges and deploys when the owner asks | none | accepted (owner) | not applicable | implemented |
| [AD-031](AD-031-lighter-map-with-names.md) | A lighter map that shows the names of the places | `web` | accepted (owner and agent) | not applicable | implemented |
| [AD-032](AD-032-sort-by-distance-in-the-browser.md) | "Vicino a me" sorts the list, and the position stays in the browser | `web`, `shared` | accepted (agent) | not applicable | implemented |
| [AD-033](AD-033-wishlist-stays-in-the-browser.md) | "Voglio andarci" marks stay in the guest's browser | `web`, `shared` | accepted (agent) | not applicable | implemented |
| [AD-034](AD-034-passport.md) | A passport computed in the browser | `web` | accepted (agent) | not applicable | implemented |
| [AD-035](AD-035-link-to-one-place.md) | A link to one place, named after the "#" | `web` | accepted (agent) | not applicable | implemented |
| [AD-036](AD-036-import-google-reviews.md) | Reviews imported from a Google Takeout file, read in the browser | `web`, `worker`, `database`, `shared` | accepted (agent) | not applicable | implemented |
| [AD-037](AD-037-playful-modern-look.md) | Playful and modern: grape, lime, tabs, dishes and cards | `web` | accepted (owner) | not applicable | implemented |
| [AD-038](AD-038-google-maps-by-name.md) | Open Google Maps on the place, not on its coordinates | `web` | accepted (owner) | not applicable | implemented |
| [AD-039](AD-039-places-to-try.md) | The owner keeps a private list of places to try | `worker`, `web`, `database`, `shared` | accepted (owner) | not applicable | planned |
| [AD-040](AD-040-friends-send-suggestions-and-opinions.md) | Friends send suggestions and opinions that only the owner reads | `worker`, `web`, `database`, `shared` | accepted (owner) | not applicable | planned |
| [AD-041](AD-041-limits-on-guest-messages.md) | Strict limits on what guests can send | `worker`, `database` | accepted (owner) | not applicable | planned |
| [AD-042](AD-042-search-places-by-name.md) | Search a place by name with Geoapify, after a trial | `worker`, `web` | accepted (owner and agent) | not applicable | planned |
| [AD-043](AD-043-full-backup-and-restore.md) | One file to download everything and load it back | `worker`, `web`, `database`, `photo-store` | accepted (owner and agent) | not applicable | planned |
| [AD-044](AD-044-browser-tests-with-webkit.md) | Browser tests also run on the engine of Safari | cross-cutting | accepted (owner) | not applicable | planned |

Every record names its `Affected components` with identifiers from the
[building-block view](../README.md#5-building-block-view), or `cross-cutting`
or `none`. Each affected module's README links the record, so an agent working
in that module reaches it; see [module documentation](../../guides/module-docs.md).

A proposed ADR must have an owner and `Decide by` boundary matching its affected
roadmap step or another explicit gate. At the boundary, resolve it or record an
owner-directed deferral with consequences and a new deadline.

Accepted records need actual owner direction or an explicitly delegated decision
authority. Record acceptance independently from implementation evidence.
Use a new superseding record when changing an accepted decision; preserve the
old context and link both directions. Update relevant arc42 views, requirements,
workflow contracts, ODs, and roadmap in the same change.
