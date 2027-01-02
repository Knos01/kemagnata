# AD-020: Three test levels, with real local services

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: QA-001, QA-002
- Related ODs / experiments / step: Step 1
- Affected components: cross-cutting
- Supersedes / superseded by: extended by [AD-044](AD-044-browser-tests-with-webkit.md)

## Context and forces

The worst failure is publishing something private.

## Options

The first option is the selected one.

- **Rules in Vitest, API on the Workers runtime, journeys in Chromium.**
- Mocked database: would not prove what the queries return.
- Browser tests only: slow and imprecise on privacy.

## Decision and rationale

Unit tests cover pure rules. API tests run in `workerd` with local D1 and R2. Playwright
covers guest and owner journeys at desktop and phone size. Privacy tests compare the
complete guest answer.

## Consequences

- Nothing here tests the real Cloudflare account, Safari or a real phone.
- Browser tests need the OpenFreeMap service to be reachable.

## Acceptance or resolution

Decided by the agent on 2026-12-29 under the owner's delegation of the same day
(proceed without further questions and record every choice as an ADR). The owner has
not reviewed this choice individually and can reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
