# AD-040: Friends send suggestions and opinions that only the owner reads

- Decision status: accepted
- Implementation status: planned
- Date: 2027-01-02
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-020, FR-021, FR-022; QA-001
- Related ODs / experiments / step: OD-007, Step 4
- Affected components: `worker`, `web`, `database`, `shared`
- Supersedes / superseded by: extends [AD-002](AD-002-secret-link-access.md), whose guests could only read, and [AD-027](AD-027-votes-stay-in-the-browser.md)

## Context and forces

The map stays the owner's, but friends should be able to contribute. They have no account, and anyone
who receives the secret link can write.

## Options

The first option is the selected one.

- **Signed messages that only the owner reads.**
- Publish them after the owner's approval: the owner's first idea, set aside "for now".
- Publish them at once: strangers could write on the owner's map.
- A personal link for each friend: a more reliable signature, but more work for the owner.

## Decision and rationale

A **suggestion** is about a new place: name, position, signature and one sentence, with optional
cuisine and price, and no photos. The owner adds it to the places to try or deletes it.

An **opinion** is about a recommended place: signature, "Lo consiglio" or "Non lo consiglio", and an
optional sentence. It starts from the existing vote: the vote stays in the browser until the guest
taps "Fallo sapere". An opinion never changes the verdict.

If the owner later recommends a suggested place, guests see "suggerito da" with the signature. This is
the only new field of the guest answer; the sentence is never published. The page says all this
before sending. Afterwards it says "Inviato, lo vedrà solo chi gestisce la mappa" for an opinion, and
"Inviato a chi gestisce la mappa" for a suggestion, whose signature may appear later.

If a suggested place is already visible, the page shows it instead. If the owner has it but hides it,
the answer to the guest is the same as for any new place. The owner sees which place it matches and
does not add it twice: they can attach the signature to the existing place, or delete the suggestion.

## Consequences

- A signature is not proof of identity: anyone with the link can write any name.
- The site now stores data about other people. The owner can delete each message with its signature,
  and can remove a signature that already passed to a place to try or to a place. A friend who wants a change or a deletion asks the owner.
- New messages appear as a number on "Gestisci"; no email is sent.
- Publishing suggestions or opinions needs a new decision.

## Acceptance or resolution

Chosen by the project owner on 2027-01-02, in four rounds of questions in the agent conversation.

## Implementation and evidence

Not implemented. Planned in [Step 4](../../roadmap/step-4-places-to-try-and-contributions.md).
