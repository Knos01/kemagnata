# AD-042: Search a place by name with Geoapify, after a trial

- Decision status: accepted
- Implementation status: planned
- Date: 2027-01-02
- Owner / decision authority: project owner for a free search, agent for the provider
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-024; C-001
- Related ODs / experiments / step: OD-009, Step 4
- Affected components: `worker`, `web`
- Supersedes / superseded by: replaces the "no search service" part of [AD-013](AD-013-no-geocoder.md) once implemented; its three ways to set a position stay

## Context and forces

Setting a position by hand is slow, and friends will have to do it too. The service must be free, and
its results are stored for good.

## Options

The first option is the selected one.

- **Geoapify**: 3,000 free credits a day without a card; its documentation says results can be stored.
- Google Places: finds restaurants well, but its names cannot be stored.
- LocationIQ: the free plan allows keeping answers for 48 hours only.
- Public Nominatim: no search while typing; already excluded by AD-013.
- Public Photon server: for "very occasional" searches, without guarantees.

## Decision and rationale

Try Geoapify first with well-known restaurants in several countries. Adopt it only if it finds them by
name; otherwise the present ways stay and the owner chooses again (OD-009). The search starts with a
button, not at every letter. The Worker asks the service, so its key stays secret and the service does
not receive the visitor's address.

## Consequences

- The owner must create a free account and add its key as a secret.
- The searched text reaches Geoapify, and the page must credit Geoapify and OpenStreetMap.
- Guests' searches use the same free allowance, within the limits of
  [AD-041](AD-041-limits-on-guest-messages.md).
- Without a key, or when the service fails, the present ways keep working.
- Sources read on 2027-01-02: [prices](https://www.geoapify.com/pricing/),
  [terms](https://www.geoapify.com/terms-and-conditions/) and
  [Places documentation](https://apidocs.geoapify.com/docs/places/). The permission to store results
  comes from the documentation; confirm it in the terms during the trial.

## Acceptance or resolution

On 2027-01-02 the owner accepted a name search on condition that it is free. The agent chose which
service to try first.

## Implementation and evidence

Not implemented. Planned in [Step 4](../../roadmap/step-4-places-to-try-and-contributions.md).
