# User journeys

Requirements are in [the baseline](project-specification.md).

## J-001: A friend looks for a place to eat

Requirements: FR-001, FR-002, FR-006, FR-007.

1. The friend opens the secret link received from the owner.
2. The map shows every recommended place; the list shows the same places.
3. Filters and search narrow both together.
4. A place opens with review, photos, options and a link to Google Maps.

5. The guest says which places they liked. After three answers the page shows how often they agree
   with the owner; from the first liked place it suggests similar ones with the reason (FR-011).
6. The guest can sort the list by distance (FR-014), mark places to try and see only those (FR-015),
   narrow the list from the passport (FR-016), or share a link that opens one place (FR-017).

A changed or wrong link explains that a new one is needed. If nothing matches, the page
suggests fewer filters. If the map service fails, the list keeps working.

## J-002: The owner records a meal

Requirements: FR-003, FR-004, FR-005, FR-008, FR-009.

1. The owner logs in, opens "Gestisci" and chooses "Aggiungi posto".
2. A name and a position are enough. The position comes from a tap on the map, the phone, or a
   pasted Google Maps link.
3. Without a verdict the place stays private as "Da giudicare".
4. Visits and photos are added from the saved place.

A failed save keeps the form as it was. A photo that cannot be read is named and skipped.
A visit in the future is refused.

## J-003: The owner corrects or removes something

Requirements: FR-003, FR-004, FR-008, FR-009.

Every field, visit and photo can be changed or deleted. Deletion asks for confirmation and
cannot be undone in the app. Changing the verdict, also with one tap on
the open place, shows or hides it for guests at once.

## J-005: The owner imports Google Maps reviews

Requirements: FR-004, FR-010.

1. The owner downloads the reviews from Google Takeout and chooses "Importa da Google"
   in "Gestisci".
2. The page lists what is new and separates what may not be a restaurant or may already be there.
3. The owner chooses the places and, if wanted, a verdict. Otherwise they stay "Da giudicare".

A file without reviews is refused with the reason. A failed import can be repeated safely.
Reviews without a name or position are listed, to be added by hand.

## J-004: The owner revokes the link

Requirement: FR-001. The owner replaces the secret as described in
[the deployment runbook](../operations/deploy.md#change-a-secret). Every old link stops working.
