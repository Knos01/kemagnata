# Architecture

- Architecture status: accepted direction, implemented locally
- Current system: complete Step 1 application, running on local Cloudflare simulators
- Target: the same application in the owner's Cloudflare account
- Related: [product baseline](../product/project-specification.md),
  [roadmap](../roadmap.md), [ADRs](decisions/README.md)

## 1. Introduction and goals

A private map of restaurants with one writer and a few readers. In order of priority: keep private
data private, stay free and simple to run, be quick to use on a phone.

## 2. Architecture constraints

Constraints C-001 to C-005 are in the
[specification](../product/project-specification.md#constraints-and-confirmed-decisions). The free
Workers plan allows 10 ms of CPU time per request, which rules out image processing and slow
password hashing on the server.

## 3. Context and scope

```mermaid
flowchart LR
    guest[Guest browser] -- secret link --> app[Kemagnata Worker]
    owner[Owner browser] -- session cookie --> app
    app --> d1[(D1 database)]
    app --> r2[(R2 photos)]
    guest -- map tiles --> ofm[OpenFreeMap]
    owner -- map tiles --> ofm
```

The Worker is the only way to the data. Browsers are untrusted: every rule about visibility is
applied in the Worker.

Planned in [Step 4](../roadmap/step-4-places-to-try-and-contributions.md): guests also send
suggestions and opinions ([AD-040](decisions/AD-040-friends-send-suggestions-and-opinions.md)), and the
Worker asks a search service for places by name ([AD-042](decisions/AD-042-search-places-by-name.md)).

## 4. Solution strategy

- One Worker with a database and a private photo store ([AD-007](decisions/AD-007-cloudflare-hosting.md)).
- A separate, explicit guest answer instead of hiding fields in the page
  ([AD-005](decisions/AD-005-visit-date-privacy.md)).
- Heavy work in the browser: photo resizing ([AD-016](decisions/AD-016-photo-pipeline.md)) and
  filtering ([AD-014](decisions/AD-014-client-side-filters.md)).

## 5. Building-block view

| Component | Responsibility / interface | Dependencies / data owner | Module docs | Current vs target |
| --- | --- | --- | --- | --- |
| `web` | `src/web`: pages for guests and owner | `shared`, the Worker's API, OpenFreeMap | none yet | implemented |
| `worker` | `src/worker`: API, access rules, photo cleaning | `shared`, `database`, `photo-store` | none yet | implemented |
| `shared` | `src/shared`: data shapes and rules without I/O | none | none yet | implemented |
| `database` | D1 tables created by `migrations/` | owns places, visits and photo records | none yet | local only |
| `photo-store` | Private R2 bucket with JPEG files named by photo id | owns photo files | none yet | local only |

`web` and `worker` do not import each other. The code is small enough to read directly, so no
module has its own README.

## 6. Runtime view

```mermaid
sequenceDiagram
    participant G as Guest
    participant W as Worker
    participant D as D1
    participant R as R2
    G->>W: GET /api/s/{token}/places
    W->>W: compare token
    W->>D: recommended places, latest visit, photo ids
    W->>W: compute "recent", copy public fields
    W-->>G: public places
    G->>W: GET /api/s/{token}/photos/{id}
    W->>D: is its place recommended?
    W->>R: read file
    W-->>G: JPEG without dates
```

- **Photo upload:** the file is stored first, then its record. If the record fails, the file is
  removed.
- **Place deletion:** records go first in one transaction, then files. If file deletion fails, an
  unreachable file remains in the private bucket.
- **Concurrent edits:** the last save wins. There is one writer.

## 7. Deployment view

Target: one Worker serving static files and `/api/*`, one D1 database and one R2 bucket in the
owner's account, with three Worker secrets. Nothing is deployed yet. Follow
[the deployment runbook](../operations/deploy.md). Development uses Wrangler's local simulators.

## 8. Cross-cutting concepts

- **Access:** see [AD-002](decisions/AD-002-secret-link-access.md) and
  [AD-003](decisions/AD-003-owner-login.md). Missing secrets stop the application.
- **Privacy:** guest data is built field by field; hidden data never reaches the page.
- **Validation:** Zod schemas at the API and constraints in the database.
- **Browser protection:** a strict Content-Security-Policy in `public/_headers`, plus an origin
  check on form-like requests.
- **Logging:** only `request_failed` with the error message. No addresses, tokens or place data.
- **Errors:** the API answers with a status and a short English message; the page explains in
  Italian what to do.

## 9. Architecture decisions

See the [ADR index](decisions/README.md).

## 10. Quality requirements

| ID | Stimulus / environment | Required response | Verification / status |
| --- | --- | --- | --- |
| QA-001 | A guest reads everything the API offers | No visit date, private note, hidden place, hidden photo or photo metadata; from Step 4, no place to try, suggestion, opinion or friend's sentence | API tests; passing locally, Step 4 data planned |
| QA-002 | Someone without a valid session calls any owner address | Status 401 and no change | API tests on every owner route; passing locally |
| QA-003 | A change is pushed to the public repository | It contains no secret and no real personal data | Diff review before each push; not automated |
| QA-004 | A guest opens the link on a phone | Map and list are usable at phone size | Browser test at phone size; not tried on a real phone |
| QA-005 | A guest opens the link for the first time on a phone | The list does not wait for the map code | Browser test with the map blocked; loading time on a real network not measured |

## 11. Risks and technical debt

- The secret link can be forwarded ([AD-002](decisions/AD-002-secret-link-access.md)).
- "Visited recently" can reveal an approximate date to someone who watches it daily
  ([AD-005](decisions/AD-005-visit-date-privacy.md)).
- OpenFreeMap has no service guarantee ([AD-012](decisions/AD-012-maplibre-and-openfreemap.md)).
- Google's export does not document a link between photos and places (OD-006 in the
  [register](../open-decisions.md)).
- No automatic backup exists: the owner exports the data by hand once a month (OD-005).
- Anyone can use up the free daily requests and make the site unavailable until the next day.
  This exposes no data and, on the free plan, costs nothing.
- With about 2,000 places, the list may approach the 10 ms CPU limit (estimate from the review).

## 12. Glossary

See the [domain glossary](../product/glossary.md).
