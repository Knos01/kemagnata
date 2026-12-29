# AD-016: Photos are redrawn in the browser and cleaned again by the Worker

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-009; QA-001
- Related ODs / experiments / step: Step 1
- Affected components: `web`, `worker`, `photo-store`
- Supersedes / superseded by: none

## Context and forces

Phone photos contain capture date and GPS position, and sometimes a hidden video. They
are also several megabytes large.

## Options

The first option is the selected one.

- **Shrink in the browser, then strip on the server.**
- Browser only: a different client could upload the original.
- Cloudflare Images: a separate paid product.

## Decision and rationale

The browser redraws the photo to at most 1600 pixels as JPEG. The Worker accepts only
JPEG and copies only the parts needed to decode it. Photos stay in a private bucket and
pass through the Worker, which checks that the place is recommended.

## Consequences

- The original file is not kept; the owner keeps it on the phone.
- The owner's rule "food and venue only, no recognizable people" is a reminder in the
  form. Software does not enforce it.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
