# AD-043: One file to download everything and load it back

- Decision status: accepted
- Implementation status: planned
- Date: 2027-01-02
- Owner / decision authority: project owner; the way of restoring is the agent's
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-025
- Related ODs / experiments / step: OD-005, Step 4
- Affected components: `worker`, `web`, `database`, `photo-store`
- Supersedes / superseded by: none

## Context and forces

The monthly backup is a command, and it leaves the photos out.

## Options

The first option is the selected one.

- **Download and restore from "Gestisci".**
- Download only: safer, but recovery stays a manual job. The agent recommended it; the owner wants
  both.
- Automatic backups elsewhere: another service and another copy of private data.

## Decision and rationale

"Scarica tutto" gives the owner one file with places, visits, notes, places to try, suggestions,
opinions and photos. "Ricarica tutto" replaces the whole content with that file; it does not merge.
It checks the complete file before changing anything, says what will be replaced, offers to download
the present state first, and asks for confirmation.

## Consequences

- A wrong restore loses what was added after the backup, hence the download offered first.
- An interrupted restore must leave the previous data usable; this needs a test.
- The file holds visit dates, private notes and friends' signatures. It never belongs in the repository.
- Secrets and the secret link are not in the file.
- The 10 ms of CPU of the free plan require work in small parts and in the browser.

## Acceptance or resolution

Chosen by the project owner on 2027-01-02, in four rounds of questions in the agent conversation. The replacement instead of a merge was chosen by the agent.

## Implementation and evidence

Not implemented. Planned in [Step 4](../../roadmap/step-4-places-to-try-and-contributions.md).
