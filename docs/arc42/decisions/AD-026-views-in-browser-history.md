# AD-026: Views are browser history entries, and a login can interrupt a form

- Decision status: accepted
- Implementation status: implemented
- Date: 2026-12-29
- Owner / decision authority: agent, delegated by the project owner
- Decide by: not applicable (accepted)
- Related requirements / quality scenarios: FR-003; J-002
- Related ODs / experiments / step: Step 1
- Affected components: `web`
- Supersedes / superseded by: partly superseded by [AD-035](AD-035-link-to-one-place.md), which
  adds an address for a shared place, and extended with tabs by
  [AD-037](AD-037-playful-modern-look.md); the rest stays valid

## Context and forces

On a phone the Back button left the app and lost what was being typed. An expired session gave a
misleading message, and reloading lost the form.

## Options

The first option is the selected one.

- **Use the browser history directly and log in over the open form.**
- A routing library: more than three views need.
- Save drafts in the browser: safer against closing the page, but leaves private notes on the
  device.

## Decision and rationale

The order is always list, detail, form. Leaving a form or a visit note with
unsaved edits asks first. An answer that arrives after the owner has moved on updates the list but
never changes the view. When the
session expires, a login window opens over the page and the text stays in place. A failed refresh
shows a notice instead of replacing the page.

## Consequences

- Addresses do not change, so a single place cannot be linked yet.
- Closing or reloading the browser tab still loses an unsaved form.

## Acceptance or resolution

Decided by the agent on 2026-12-29 after a three-agent review, under the owner's
delegation of the same day. The owner has not reviewed this choice individually and can
reverse it with a superseding record.

## Implementation and evidence

Implemented in Step 1; see its
[validation record](../../roadmap/step-1-map-and-places.md#validation-and-evidence).
