# Open decisions

This register makes uncertainty actionable. A question is not resolved by a
proposed default, a successful experiment, or the absence of an owner reply.

| ID | Question | Components | Status | Proposal / current knowledge | Owner | Decide by | Resolution / links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OD-001 | What are the confirmed first-release requirements and exclusions? | cross-cutting | resolved | Four rounds of questions with the owner. | Project owner | Step 0 exit | 2026-12-29: [specification](product/project-specification.md) |
| OD-002 | Which architecture choices must be accepted before the first implementation step? | cross-cutting | resolved | The owner delegated the remaining choices. | Project owner | Step 0 exit | 2026-12-29: [ADR index](arc42/decisions/README.md) |
| OD-003 | What are the project's validation, review, publication, and merge authorities? | cross-cutting | resolved | The owner merges and deploys, or asks the agent to. | Project owner | Step 0 exit | 2026-12-29: [AD-024](arc42/decisions/AD-024-delivery-authority.md); 2026-12-30: [AD-030](arc42/decisions/AD-030-agent-merges-and-deploys-on-request.md) |
| OD-004 | Is Kemagnata the final name, and is a domain wanted? | cross-cutting | open | The owner keeps the name "for now". The free `workers.dev` address works without a domain. | Project owner | Before buying a domain | [AD-001](arc42/decisions/AD-001-project-name.md) |
| OD-005 | How often are data and photos backed up, and where? | `database`, `photo-store` | resolved | A monthly manual export of the data. Photos have no backup beyond the originals on the phone. | Project owner | Step 1 exit | 2026-12-30: the owner accepted the proposal, see [operations](operations/README.md#backup-and-recovery) |
| OD-006 | How are exported Google photos matched to places? | `worker`, `web` | open | Proposal: nearest place and date, with confirmation of uncertain cases. Needs a real export. | Project owner | Step 2 start | [Step 2](roadmap/step-2-google-maps-import.md) |
| OD-007 | Should guests' votes be stored on the server, so that the owner sees them and guests are compared with each other? | `worker`, `database`, `web` | open | Proposal: after real use of the browser version, with a nickname, a notice and deletion. | Project owner | When the owner wants stage B | [AD-027](arc42/decisions/AD-027-votes-stay-in-the-browser.md) |
| OD-008 | How is the area where the owner lives protected, when many shared places are close together? | `worker`, `web` | resolved | No protection: guests see exact positions. The owner knows that clusters can hint at a home and accepts it. | Project owner | Before the first deployment | 2026-12-30: owner's choice, no change to [AD-004](arc42/decisions/AD-004-verdicts-and-visibility.md) |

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
