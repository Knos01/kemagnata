# Step 4: Places to try, contributions and publication

Status: active

## Intent

The owner remembers places to try, friends send suggestions and opinions, and the site goes online.
On 2027-01-02 the owner asked for these features before publication. Requirements FR-019 to FR-025 in
the [specification](../product/project-specification.md#requirements).

## Required context

| Concern / increment | Canonical source / section / IDs | Why needed |
| --- | --- | --- |
| 1. Safari | [AD-044](../arc42/decisions/AD-044-browser-tests-with-webkit.md) | Which engine and size the tests add. |
| 2. Backup | [AD-043](../arc42/decisions/AD-043-full-backup-and-restore.md) | Restoring replaces everything. |
| 3. Places to try | [AD-039](../arc42/decisions/AD-039-places-to-try.md), [AD-004](../arc42/decisions/AD-004-verdicts-and-visibility.md) | A new kind of hidden data. |
| 4. Name search | [AD-042](../arc42/decisions/AD-042-search-places-by-name.md), [AD-013](../arc42/decisions/AD-013-no-geocoder.md) | Trial first; the present ways stay. |
| 5. Contributions | [AD-040](../arc42/decisions/AD-040-friends-send-suggestions-and-opinions.md), [AD-041](../arc42/decisions/AD-041-limits-on-guest-messages.md), [AD-027](../arc42/decisions/AD-027-votes-stay-in-the-browser.md) | First writing by guests. |
| 6. Publication | [AD-030](../arc42/decisions/AD-030-agent-merges-and-deploys-on-request.md), [deployment runbook](../operations/deploy.md) | Needs the owner's request. |

## Prerequisites

Step 1 is complete: the owner accepted it on 2027-01-02, and its publication criterion moved here.

## Start decisions

None. OD-009 in the [register](../open-decisions.md) is due before increment 4.

## Deliverables

In the order agreed with the owner:

1. Visual defects corrected without changing the style (on phones the list starts too low, cards
   without photos are empty, "Gestisci" has no order), and browser tests on WebKit.
2. "Scarica tutto" and "Ricarica tutto".
3. The owner's places to try.
4. Search by name, if the trial succeeds.
5. Suggestions and opinions of friends, with their limits.
6. A separate review, then publication.

## Non-goals

Publishing suggestions or opinions, photos from friends, accounts, personal links, email, a captcha,
free-form questions, and importing Google photos (Step 2, after this one).

## Exit criteria

- No guest answer contains a place to try, a suggestion, an opinion or the sentence of a friend.
- Suggesting a place that the owner hides gives the same answer as suggesting a new one.
- The daily, unread and length limits refuse the next message without saving it, and the daily limit
  refuses the next guest search. The limits per minute are best effort.
- Removing a signature removes it from the message, the place to try and the place.
- A backup restored into an empty copy gives the same data and photos; a broken or interrupted
  restore keeps the previous data usable.
- The journeys pass on Chromium and WebKit.
- The site is deployed to the owner's account and tried by the owner.

## Exit decisions

None known yet.

## Owner acceptance

Pending.
