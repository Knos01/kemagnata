# AD-003: Owner login: random passphrase and signed cookie

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-003; QA-002
- Related ODs / experiments / step: Step 1
- Affected components: `worker`, `web`
- Supersedes / superseded by: none

## Context and forces

Exactly one person writes. The free Workers plan allows 10 ms of CPU time per request,
too little for a deliberately slow password hash.

## Options

The first option is the selected one.

- **Generated passphrase and signed session cookie**: no extra service, works locally.
- Cloudflare Access: strong, but adds a Zero Trust account and different local behavior.
- Passkeys: the best phone experience, more code and a recovery flow.
- A password chosen by a person: would need slow hashing and rate limiting.

## Decision and rationale

`OWNER_PASSPHRASE` is generated with 256 random bits, which makes guessing infeasible
without a slow hash. A login sets an HMAC-signed, `HttpOnly`, `Secure`,
`SameSite=Strict` cookie for 30 days. Secrets shorter than 32 characters stop the
application instead of weakening it.

## Consequences

- The passphrase belongs in a password manager.
- Changing `SESSION_SECRET` closes every session. There is no per-device logout.
- Passkeys remain a possible later replacement.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
