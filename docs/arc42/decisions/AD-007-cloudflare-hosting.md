# AD-007: Host on Cloudflare: Workers, D1 and R2

- Decision status: accepted
- Implementation status: partial
- Date: 2026-12-29
- Owner / decision authority: project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: C-001
- Related ODs / experiments / step: Step 1
- Affected components: `worker`, `database`, `photo-store`
- Supersedes / superseded by: none

## Context and forces

The project must cost nothing and have few parts to operate.

## Options

The first option is the selected one.

- **Cloudflare Workers, D1 and R2**: site, database and photos with one provider.
- A static site rebuilt at every change: no comfortable input from a phone.
- A home server: free, but depends on the home connection and needs maintenance.

## Decision and rationale

One Worker serves the API and the static files. D1 stores the data and R2 the photos.
Free limits read on 2026-12-29: 100,000 dynamic requests and 100,000 written rows a day,
5 GB of D1, 10 GB of R2.

## Consequences

- Beyond 10 GB, photos are billed; at about 500 KB each that is roughly 20,000 photos.
- SQLite-compatible SQL and plain JPEG files keep a later move possible.

## Acceptance or resolution

Chosen by the project owner on 2026-12-29 in the agent conversation.

## Implementation and evidence

Configuration exists and runs locally; `wrangler deploy --dry-run` passes. Nothing has been
deployed to a Cloudflare account yet. See [Step 1](../../roadmap/step-1-map-and-places.md).
