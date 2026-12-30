# AD-036: Reviews imported from a Google Takeout file, read in the browser

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: the owner asked for an easy import; details by the agent under delegation
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-004, FR-005, FR-010; QA-001, QA-002
- Related ODs / experiments / step: OD-006 (photos only, still open); Step 1, Step 2
- Affected components: `web`, `worker`, `database`, `shared`
- Supersedes / superseded by: none; applies [AD-006](AD-006-project-owns-the-data.md)

## Context and forces

The owner has many reviews on Google Maps and wants them here with little work.
[Google documents](https://developers.google.com/data-portability/schema-reference/local_actions)
the export: name, address, position, date, stars, text and answers. It does not say what kind of
place it is, and a person can review a dentist too.

## Options

The first option is the selected one.

- **The zip of Google Takeout, chosen in the page**: free, official and complete.
- Copying the Google Maps page: partial, with shortened texts and no positions.
- Google's Data Portability or Places API: needs a registered application, and Places can cost money.

## Decision and rationale

- The browser reads the zip or the JSON file, with a small reader of its own instead of a new
  library. Only the chosen places are sent.
- The number Google gives to a place is stored in `places.google_key`, which is unique. A second
  import skips it, even after the place was renamed or moved here.
- Places written by hand have no number. A similar name nearby is shown as "Forse ci sono già" and
  not selected.
- Places that do not look like restaurants, from the name and Google's questions, are shown apart
  and not selected.
- New places start as to judge. The owner may choose a verdict in the same page; it is never derived
  from stars.
- Stars, date and answers go to the private note. The date is when the review was written, so it
  does not become a visit and cannot produce "visited recently".

## Consequences

- An imported place that was deleted here is offered again.
- The city is read from the address and can be wrong or empty. Cuisine and price stay empty.
- Up to 40 places are sent per request, because the free plan limits database queries. Each request
  is saved entirely or not at all.
- Zip files over 4 GB are not supported.
- `migrations/0002_google_key.sql` must be applied before the new Worker runs.

## Acceptance or resolution

On 2026-12-30 the owner asked for a feature that imports the reviews easily. The owner has not
reviewed the details individually and can reverse them with a superseding record.

## Implementation and evidence

Implemented in Step 1. Covered by `tests/unit/google-reviews.test.ts`, `tests/api/api.test.ts` and
`tests/e2e/import.spec.ts` with invented files in the documented format. Not tried on a real export.
