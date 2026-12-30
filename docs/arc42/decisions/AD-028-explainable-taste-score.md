# AD-028: Suggestions come from a small score that explains itself

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-30
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-011
- Related ODs / experiments / step: Step 1, OD-007
- Affected components: `web`
- Supersedes / superseded by: none

## Context and forces

A suggestion must work with one guest, few votes and a few hundred places. It must not reveal which
places the owner keeps private.

## Options

The first option is the selected one.

- **A score from shared traits**: works from the first vote and can say why.
- Collaborative filtering between guests: needs many guests and votes on the server.
- Embeddings with Vectorize or Workers AI: a free allowance exists, but it adds services and cannot
  give a simple reason.

## Decision and rationale

Each vote adds to or takes from the traits of that place: cuisine (weight 3), tags (2), occasions
and price (1). Two imaginary neutral votes keep a single vote from counting as certainty. A
suggestion names the liked place it resembles and what they share; the same price alone is not enough.

Affinity is the share of voted places that the guest liked. Guests vote only recommended places, so
a sentence such as "we both disliked it" cannot exist. It is shown from the third vote.

## Consequences

- The weights are a judgement, not measured. They live in one file and can be tuned.
- Places without cuisine, tags or occasions are rarely suggested.
- Affinity cannot tell a shared dislike, because that would reveal a hidden verdict.

## Acceptance or resolution

Decided by the agent on 2026-12-30 under the owner's delegation. The owner had read a short
description of it, and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
