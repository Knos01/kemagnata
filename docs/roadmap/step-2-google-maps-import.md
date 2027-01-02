# Step 2: Import from Google Maps

Status: planned

## Intent

Bring the owner's existing reviews and photos in quickly, without typing them again.

## Required context

| Concern / increment | Canonical source / section / IDs | Why needed |
| --- | --- | --- |
| Who wins on conflict | [AD-006](../arc42/decisions/AD-006-project-owns-the-data.md) | An import must never overwrite edits. |
| Photo privacy | [AD-016](../arc42/decisions/AD-016-photo-pipeline.md) | Imported photos need the same cleaning. |
| Visibility | [AD-004](../arc42/decisions/AD-004-verdicts-and-visibility.md) | Imported places start as to judge. |

## Prerequisites

On 2026-12-30 the owner asked for the reviews before this step started. They are implemented in Step 1
([AD-036](../arc42/decisions/AD-036-import-google-reviews.md)). Photos remain here.

Steps 1 and 4 are complete, and the owner has a Google Takeout export. The export stays outside the
repository.

## Start decisions

OD-006 in the [register](../open-decisions.md): how photos are matched to places. Known on
2026-12-28 from Google's documentation, not from a real export: reviews include text, stars, date,
name, address and coordinates; photos include capture date and position, but no documented link to
a place.

## Deliverables

A photo import that lets the owner confirm uncertain matches, and a check of the review import on a
real export.

## Non-goals

Writing back to Google Maps, scheduled imports, and Google Places content.

## Exit criteria

- Importing the same export twice adds nothing the second time.
- A place edited here is unchanged after an import.
- No photo is published before the owner has judged its place.

## Exit decisions

None known yet.

## Owner acceptance

Pending.
