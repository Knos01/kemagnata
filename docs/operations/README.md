# Operations

Nothing is deployed yet.

- [Deployment runbook](deploy.md): first deployment, updates, secrets and rollback.
- [Runbook template](runbook-template.md)

## Backup and recovery

Planned, not yet tried; the schedule is open as OD-005 in the [register](../open-decisions.md).

- **Data:** on the free plan, Cloudflare documents recovery of a D1 database to any minute of the
  last seven days. For an own copy, run
  `pnpm wrangler d1 export kemagnata --remote --output exports/kemagnata.sql`. The `exports/`
  folder is ignored by Git, and the file contains every private note and visit date.
- **Photos:** no backup exists. The app stores reduced copies; keep the originals on the phone.
