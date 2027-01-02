# Project specification

- Product: Kemagnata
- Updated: 2027-01-02
- Baseline status: summary accepted by the owner; see [acceptance](#open-questions-and-acceptance)
- Implementation status: owned by the [roadmap](../roadmap.md)
- Owner/decision authority: the repository owner

## Problem, users, and success

The owner's restaurant memories are scattered in Google Maps reviews and photos. Friends ask for
advice, and there is no easy way to filter, complete or share them. The project succeeds when the
owner can answer "where should I eat in…?" by sending one link.

Users are one **owner**, who writes and sees everything, and **guests**, who read recommended
places and, from Step 4, can send suggestions and opinions to the owner.

## First-release scope

Map, list, filters, place detail and manual input. Google Maps reviews can be imported;
photos follow in Step 2. Since 2027-01-02 the release also includes FR-019 to FR-025
([Step 4](../roadmap/step-4-places-to-try-and-contributions.md)). Works on current phone and computer browsers.

## Requirements

All rows come from the owner's answers of 2026-12-29 unless noted.

| ID | Requirement | Source / confirmation status | Acceptance condition |
| --- | --- | --- | --- |
| FR-001 | Guests enter with a secret link, without an account. | confirmed | The right link opens the map; any other link shows nothing. |
| FR-002 | Guests see recommended places with review, photos and details. | confirmed | Other places and their photos are never in an answer to a guest. |
| FR-003 | The owner logs in and creates, edits and deletes places. Only name and position are required. | confirmed | A place with just these two is saved; without login every owner request is refused. |
| FR-004 | Each place has one verdict: recommended, not convinced, or to judge. | confirmed | New places start as to judge. |
| FR-005 | Visit dates and private notes are visible to the owner only. Guests may see "visited recently" for a latest visit less than six months old. | confirmed | No guest answer contains a date or a private note. |
| FR-006 | World map and list on one website that works on phone and computer. | confirmed | Both show the same filtered places. |
| FR-007 | Text search and filters by country, city, cuisine, price, occasion, tag, vegetarian options and vegan options. | confirmed | Every filter narrows map and list. |
| FR-008 | A place can have several visits, each with date, note and photos. | confirmed | Visits can be added, corrected and removed. |
| FR-009 | Photos of food and venue, without hidden date or position. | confirmed | A stored photo contains no metadata. |
| FR-010 | Import existing Google Maps reviews and photos quickly; edits here always win. | confirmed; reviews brought forward by the owner on 2026-12-30, photos in Step 2 | A repeated import changes nothing that already exists. |
| FR-011 | Guests say which recommended places they liked, and see how often they agree with the owner and what else they may like. | confirmed on 2026-12-30 | The votes never leave the browser, unless the guest sends one as an opinion (FR-021); every suggestion gives its reason. |
| FR-012 | The map is in 3D and playful. | confirmed on 2026-12-30 | A globe from afar, raised buildings up close, a dish for each place. |
| FR-013 | The map moves smoothly and shows the name of each place above its dish. | confirmed on 2026-12-30 | Names never cover each other or another dish; the selected, hovered or focused one is always shown. |
| FR-014 | Guests and owner can sort the visible places by distance from where they are. | chosen by the agent on 2026-12-30 under the owner's delegation | Each row shows its distance; the position is never sent, stored or logged. |
| FR-015 | Guests can mark places they want to go to and see only those on list and map. | chosen by the agent on 2026-12-30 under the owner's delegation | The marks survive a reload, never leave the browser, and the owner does not see them. |
| FR-016 | A passport counts places, cities and countries and shows the most frequent cuisines; each entry narrows map and list. | chosen by the agent on 2026-12-30 under the owner's delegation | Counts cover only the places that person receives; tapping an entry again clears it. |
| FR-017 | A link opens the map on one recommended place. | chosen by the agent on 2026-12-30 under the owner's delegation | The owner's link is the guest link; hidden, deleted and unknown places give the same message. |
| FR-018 | The site looks playful but modern, and shows one thing at a time. | confirmed on 2026-12-30 | List, passport, tastes and management are separate tabs, always in reach. |
| FR-019 | The owner keeps a private list of places to try. | confirmed on 2027-01-02; Step 4 | No guest answer reveals it; the first visit turns an entry into a place to judge. |
| FR-020 | Guests can suggest a new place, signed, without an account. | confirmed on 2027-01-02; Step 4 | Only the owner reads it, and can add it to the places to try or delete it. |
| FR-021 | Guests can send a signed opinion on a recommended place. | confirmed on 2027-01-02; Step 4 | Nothing leaves the browser without "Fallo sapere"; the verdict does not change. |
| FR-022 | A suggested place that the owner later recommends says who suggested it. | confirmed on 2027-01-02; Step 4 | Guests see the signature only on recommended places, never the sentence; the page says so before sending. |
| FR-023 | What guests send is strictly limited. | confirmed on 2027-01-02; Step 4 | Beyond 20 a day, 30 unread or 300 characters nothing is saved and the page explains it; 2 a minute per connection is best effort. |
| FR-024 | A place can be searched by name when adding or suggesting it. | confirmed on 2027-01-02; Step 4, only if free | Choosing a result fills position, city and country; without the service the other ways work. |
| FR-025 | The owner downloads everything in one file and can load it back. | confirmed on 2027-01-02; Step 4 | A restored copy has the same data and photos; a broken file changes nothing. |

## Domain rules and authority

- The verdict decides visibility ([AD-004](../arc42/decisions/AD-004-verdicts-and-visibility.md)).
- The project's data wins over Google Maps ([AD-006](../arc42/decisions/AD-006-project-owns-the-data.md)).
- Visit dates use the Rome calendar ([AD-005](../arc42/decisions/AD-005-visit-date-privacy.md)).

Terms are defined in the [glossary](glossary.md).

## Journeys and failure behavior

See [user journeys](user-journeys.md).

## Data and integrations

The owner's places, visits, notes and photos are personal data and stay in the owner's Cloudflare
account. OpenFreeMap serves the map background and receives no place data. Google Maps receives
the name and city of a place, or its coordinates, only when someone follows a place's Google Maps link. From Step 4, friends' messages with their signatures are
stored in the owner's Cloudflare account too, and the text of a name search reaches the search service. Backup is described in
[operations](../operations/README.md).

## Quality requirements

See [arc42 section 10](../arc42/README.md#10-quality-requirements).

## Constraints and confirmed decisions

| ID | Constraint |
| --- | --- |
| C-001 | Running costs are zero, within free plans. A domain is optional. |
| C-002 | The repository is public from the first day and contains nothing sensitive. |
| C-003 | The owner delegates design choices; each is recorded as an ADR. |
| C-004 | The name is Italian, playful and contains a K. |
| C-005 | The project follows the FounDaTionZy foundation. |

## Non-goals and deferred work

- Free-form questions answered by AI: deferred to [Step 3](../roadmap/step-3-free-form-questions.md).
- Several owners, maps for friends, guest accounts and published comments by others: not planned.
  Friends' messages are read by the owner only
  ([AD-040](../arc42/decisions/AD-040-friends-send-suggestions-and-opinions.md)).
- Writing back to Google Maps, native apps and offline input: not planned.

## Open questions and acceptance

Open questions are in the [register](../open-decisions.md).

On 2027-01-02 the owner answered four more rounds of questions about the next features (FR-019 to
FR-025) and asked for them before the site goes online.

On 2026-12-29 the owner answered four rounds of questions, received a summary of these
requirements, and told the agent to start and proceed without further questions. That accepts
the summary and delegates the remaining choices. The owner has not reviewed this document line
by line.
