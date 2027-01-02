# AD-044: Browser tests also run on the engine of Safari

- Decision status: accepted
- Implementation status: planned
- Date: 2027-01-02
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-006; QA-004
- Related ODs / experiments / step: Step 4
- Affected components: cross-cutting
- Supersedes / superseded by: extends [AD-020](AD-020-test-strategy.md)

## Context and forces

Friends with an iPhone use the engine of Safari, while every browser test runs in Chromium.

## Options

The first option is the selected one.

- **Add WebKit to Playwright, before the site goes online.**
- Wait for reports from friends: the first impression would already be spoiled.

## Decision and rationale

The journeys of guest and owner also run in the WebKit that Playwright installs, at phone size.

## Consequences

- The browser tests take longer.
- Playwright's WebKit is close to Safari but is not Safari on a real iPhone.

## Acceptance or resolution

Chosen by the project owner on 2027-01-02, in four rounds of questions in the agent conversation.

## Implementation and evidence

Not implemented. Planned in [Step 4](../../roadmap/step-4-places-to-try-and-contributions.md).
