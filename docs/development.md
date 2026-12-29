# Development and documentation checks

## Set up

Node.js 22 or newer and pnpm are required; Python 3.11 or newer runs the documentation checker.
Follow [the quick start](../README.md#try-it-locally). Local data lives in `.wrangler/`; delete that
folder to start again.

`pnpm dev` builds the pages once and serves everything on one address. While editing pages, run
`pnpm dev:web` in a second terminal and reload the browser after each save.

## Current commands

| Command | Checks |
| --- | --- |
| `pnpm test` | Rules and API |
| `pnpm build`, then `pnpm test:e2e` | Guest and owner journeys. First run `pnpm exec playwright install chromium` |
| `pnpm check:types` | Types of Worker, pages and tests |
| `pnpm check:format` | Formatting; `pnpm format` fixes it |
| `python scripts/check_docs.py --initialized` | Documentation structure and links |
| `git diff --check` | Whitespace |

After changing the documentation checker, also run
`python -m unittest discover -s scripts -p "test_*.py"`.

## What the checker covers

- Files from Git's list of tracked and unignored untracked files when the root
  is a Git checkout, so ignored build output is never checked; other roots, such
  as test fixtures, are walked with a built-in skip list. The result line names
  the source used.
- Required baseline files and UTF-8 text hygiene: final newline, LF endings,
  and trailing whitespace in supported text files.
- Closed Markdown fences.
- Relative inline and reference-style links, target paths, and fragments for
  ordinary GitHub-style ATX headings in Markdown.
- Markdown discoverability from the root README/agent/contribution entry points.
- ADR/experiment records discoverable from their indexes.
- Roadmap rows linked to step documents, matching status, valid step statuses,
  and at most one selected active/blocked step.
- Twelve numbered arc42 sections.
- [Module documentation](guides/module-docs.md#what-the-checker-enforces):
  required README sections and global links for modules registered in the
  building-block view, ADR `Affected components` fields and the matching README
  links, `Governed by:` links in module docs, and roadmap-step links in module
  plans.
- Unresolved project-field markers in initialized mode.

It supports this repository's Markdown conventions, not every extension of
Markdown. Use relative Markdown links, ATX headings, and simple destinations;
custom HTML anchors, generated docs, and other schemas need explicit tooling.

It does not check external URL availability, semantic correctness, complete
requirements, actual OD/ADR acceptance, application behavior, secrets, provider
capabilities, live repository settings, or CI enforcement. Review those directly.
A clean result does not make an application ready for release.

For `Required context` maps, the checker verifies supported links and anchors;
it does not assess completeness, correct reading-path selection, or whether an
agent followed the protocol. Review those against the requested outcome and its
dependencies. Context savings and reliable continuation require usage evidence.

The checker follows links to handoffs and historical records, but does not verify
that a handoff is current, its tree identity matches the checkout, an authorization
still applies, or an old result supports today's claim. Review those using the
[resume checks](guides/agent-workflow.md#resume-from-a-handoff) and
[history guide](guides/current-state-and-history.md).

## Hosted CI

[The documentation workflow](../.github/workflows/docs.yml) checks documents and whitespace.
[The application workflow](../.github/workflows/app.yml) runs static checks, tests and browser tests
as separate jobs. Both have read-only permissions and no secrets. CI does not deploy, and no branch
protection is installed.

## Project test strategy

Decided in [AD-020](arc42/decisions/AD-020-test-strategy.md).

- `tests/unit`: rules without I/O, such as recency, filters and photo cleaning.
- `tests/api`: the real Worker code on local `workerd`, D1 and R2, with fixed test secrets.
- `tests/e2e`: the built app in Chromium at desktop and phone size, on a fresh local database with
  the invented places of `scripts/seed.sql`.

A change that affects what guests receive needs an API test that compares the complete answer.

### Test-first behavior changes

Use this default sequence within the agreed strategy:

1. **RED:** add a focused test for the intended behavior and run it against the
   unchanged implementation. Verify that it fails for the expected missing or
   incorrect behavior; infrastructure/setup errors do not establish RED.
2. **GREEN:** implement the behavior and run the focused test and affected checks.
3. **REFACTOR:** improve the design while keeping the relevant checks green.

A pure refactor starts from passing tests. If a new test already passes because
the behavior exists, retain useful regression coverage and record that fact.
Documentation-only changes use structural checks and review. When test-first is
impractical, record the reason and alternative validation in the change evidence;
resolve any resulting change to accepted guarantees or gates with the owner.
Preserve earlier authorization and avoid seeking approval for every test detail.

## Before publishing

Inspect the entire diff, run applicable checks, review private material, and
update affected indexes/statuses. Follow [the contribution process](../CONTRIBUTING.md)
and [the evidence template](templates/evidence-template.md).
