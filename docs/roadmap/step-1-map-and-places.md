# Step 1: Map and places

Status: complete

## Intent

The owner records places from phone or computer, and friends browse the recommended ones with one
link. Requirements FR-001 to FR-009 in the
[specification](../product/project-specification.md#requirements).

## Required context

| Concern / increment | Canonical source / section / IDs | Why needed |
| --- | --- | --- |
| What guests may see | [AD-004](../arc42/decisions/AD-004-verdicts-and-visibility.md), [AD-005](../arc42/decisions/AD-005-visit-date-privacy.md) | The main invariant of the project. |
| Access | [AD-002](../arc42/decisions/AD-002-secret-link-access.md), [AD-003](../arc42/decisions/AD-003-owner-login.md) | Secret link and owner session. |
| Photos | [AD-016](../arc42/decisions/AD-016-photo-pipeline.md) | Metadata must be removed. |
| Checks | [Development](../development.md) | Commands and their limits. |

## Deliverables

API, pages, database schema, tests, CI and deployment runbook.

## Non-goals

Google Maps photos (reviews were brought forward by the owner on 2026-12-30), address search, free-form questions, offline use.

## Exit criteria

| Criterion | Assessment on 2026-12-29 |
| --- | --- |
| A guest receives only recommended places and no private data | met locally |
| Every owner address refuses requests without login | met locally |
| Places, visits and photos can be added, corrected and removed | met locally; photos can be added and removed |
| Search and every filter narrow map and list | met locally |
| Map with names, distance, places to try, passport and place links (added on 2026-12-30) | met locally with invented places |
| Playful, modern look with tabs, chosen by the owner on a prototype (added on 2026-12-30) | met locally |
| Google Maps reviews are imported once, without overwriting edits (added on 2026-12-30) | met locally with invented files; not tried on a real export |
| A guest compares tastes and gets suggestions with a reason (added on 2026-12-30) | met locally with invented places |
| Usable at phone and desktop size | met in Chromium; not tried on a real phone or Safari |
| Deployed to the owner's account and tried by the owner | moved to [Step 4](step-4-places-to-try-and-contributions.md) by the owner on 2027-01-02 |

## Exit decisions

OD-005 (backup) and OD-008 (home area), both resolved by the owner on 2026-12-30 in the
[register](../open-decisions.md).

## Validation and evidence

Run on 2026-12-30 on Windows 11 with Node.js 22.23, on the working tree with the
lighter map, the new list features, the review import and the new look:

| Check | Boundary | Result |
| --- | --- | --- |
| `pnpm test` | Pure rules, and the API on local `workerd`, D1 and R2 | 123 passed |
| `pnpm test:e2e` | Built app in Chromium at two sizes, local services, real OpenFreeMap except where a test stalls it | 127 passed, 1 skipped on purpose |
| `pnpm check:types`, `pnpm check:format` | Source files | passed |
| `wrangler deploy --dry-run` | Packaging only | passed |

The first version's tests were written together with the code. Instead of a failing run, five
protections were broken on purpose, one at a time: guest fields, hidden places, hidden photos,
photo metadata and session signature. The API tests failed in all five cases.

Three agents with separate contexts then reviewed security, behaviour and performance. They found
no way for a guest to read private data. They did find real defects, among them photos attached to
the wrong place when the owner opened another one during an upload. The eight browser tests in
`tests/e2e/resilience.spec.ts` failed before the fixes and pass after them.

Two more agents reviewed those fixes. They found private photos left in the browser after logout,
late answers that changed the open view, and directions links read at their starting point. The
tests in `tests/e2e/leaving.spec.ts` failed before the corrections and pass after them. The last
corrections were checked by tests, not by a further review.

On 2026-12-30 one more agent reviewed the taste comparison and the 3D map. It found no way for private
data to leave. It found places hidden while the tile server is slow, a camera that did not return to
the overview, and a tap beside the globe that set a position. The tests in `tests/e2e/camera.spec.ts`
failed before the corrections and pass after them. An older test had been tapping beside the globe
and was corrected. Nobody has reviewed these last corrections separately.

Three agents then worked at the same time on the map with names (FR-013), distance and places to try
(FR-014, FR-015), and passport and place links (FR-016, FR-017). A fourth context joined their work,
ran every check again and corrected the late streets. The review import (FR-010) and the new look (FR-018) followed.

One agent with a separate context then reviewed all the work of that day. It found eight problems:
two ways for a verdict to bring back old texts or old values, an import that lost choices or its
count when interrupted, dishes and tastes emptied by a filter, a wrong step back after refusing to
leave, and names missing on large sharp screens. All were corrected and covered by tests; nobody has
reviewed these corrections separately.

Not run: anything on a real Cloudflare account, Safari, a real phone, HEIC photos, an
accessibility audit, and a large number of places.

No person has reviewed the code.

## Owner acceptance

Accepted by the owner on 2027-01-02 in the agent conversation, as the app is today and with the limits
listed above. Publication moved to [Step 4](step-4-places-to-try-and-contributions.md).
