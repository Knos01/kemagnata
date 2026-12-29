# Runbook: Deploy to Cloudflare

- Status: planned; written from Cloudflare's documentation and never run
- Environment / supported versions: the Wrangler version in `pnpm-lock.yaml`
- Owner / required authority: the repository owner, with a Cloudflare account
- Implementation / verification evidence: only `wrangler deploy --dry-run` has passed

## Purpose and preconditions

Put the app online within the free plan ([AD-007](../arc42/decisions/AD-007-cloudflare-hosting.md)).
You need a Cloudflare account with R2 enabled. Cloudflare may ask for a payment method to enable
R2, even for free use.

## First deployment

1. Connect this computer to your account. A browser window asks for confirmation.

   ```sh
   pnpm wrangler login
   ```

2. Create the production secrets. The `.private/` folder is ignored by Git.

   ```sh
   node scripts/create-secrets.mjs .private/production.env
   ```

3. Save `OWNER_PASSPHRASE` from that file in your password manager.
4. Build and publish. Wrangler creates the database and the photo bucket if they do not exist.

   ```sh
   pnpm build
   pnpm wrangler deploy --secrets-file .private/production.env
   ```

   Expected: the address of the site. If Wrangler writes a `database_id` into `wrangler.jsonc`,
   that id is not a secret and can be committed.

5. Create the tables.

   ```sh
   pnpm db:migrate:remote
   ```

6. Open the address, log in, add a recommended place and open the copied link in a private window.
   Expected: the place is there, without dates or private notes.

Do not publish the address in this repository.

## Updates

After merging, run `pnpm db:migrate:remote` if `migrations/` changed, then `pnpm run deploy`.

## Change a secret

Changing `SHARE_TOKEN` revokes every link already sent. Changing `SESSION_SECRET` closes every
session. Use a random value of at least 32 characters:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
pnpm wrangler secret put SHARE_TOKEN
```

## Failure, recovery, and rollback

- **"Internal error" everywhere:** a secret is missing or short, or the tables do not exist. Repeat
  the related step; both are safe to repeat.
- **A bad version:** `pnpm wrangler rollback` restores the previous code. It does not undo database
  changes.
- **Damaged data:** stop editing and see [backup and recovery](README.md#backup-and-recovery).
