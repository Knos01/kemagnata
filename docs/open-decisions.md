# Open decisions

This register makes uncertainty actionable. A question is not resolved by a
proposed default, a successful experiment, or the absence of an owner reply.

| ID | Question | Components | Status | Proposal / current knowledge | Owner | Decide by | Resolution / links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OD-001 | What are the confirmed first-release requirements and exclusions? | cross-cutting | resolved | Four rounds of questions with the owner. | Project owner | Step 0 exit | 2026-12-29: [specification](product/project-specification.md) |
| OD-002 | Which architecture choices must be accepted before the first implementation step? | cross-cutting | resolved | The owner delegated the remaining choices. | Project owner | Step 0 exit | 2026-12-29: [ADR index](arc42/decisions/README.md) |
| OD-003 | What are the project's validation, review, publication, and merge authorities? | cross-cutting | resolved | The owner merges and deploys. | Project owner | Step 0 exit | 2026-12-29: [AD-024](arc42/decisions/AD-024-delivery-authority.md) |
| OD-004 | Is Kemagnata the final name, and is a domain wanted? | cross-cutting | open | The owner keeps the name "for now". The free `workers.dev` address works without a domain. | Project owner | Before buying a domain | [AD-001](arc42/decisions/AD-001-project-name.md) |
| OD-005 | How often are data and photos backed up, and where? | `database`, `photo-store` | open | Proposal: a monthly manual export, see [operations](operations/README.md). | Project owner | Step 1 exit | none |
| OD-006 | How are exported Google photos matched to places? | `worker`, `web` | open | Proposal: nearest place and date, with confirmation of uncertain cases. Needs a real export. | Project owner | Step 2 start | [Step 2](roadmap/step-2-google-maps-import.md) |

Add further questions discovered during initialization using stable
`OD-NNN` identifiers. Link relevant ADRs, experiments, and affected step
documents. Fill `Components` with identifiers from the
[building-block view](arc42/README.md#5-building-block-view), or
`cross-cutting`, so module work can filter the register. Use `open`,
`resolved`, or `deferred` as the question status; the ADR has its own
independent decision status.

Before step start/exit, enumerate every open/deferred question and proposed ADR
due at that boundary. Resolve blocking choices with the owner and record date,
direction, rationale, and source in the resolution cell or a linked record.

A deferral must explain why the current step can continue, what scope changes,
and the new `Decide by` boundary. Do not postpone a blocking item by changing
only its label. Keep resolved rows as history; do not reuse their IDs.
