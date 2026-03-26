# Backup and Restore

Backups are explicit site-level safety operations. Use them before risky theme or content migrations.

## Create a Backup

```bash
corepack pnpm run dev:cli -- backups list
corepack pnpm run dev:cli -- backups create
```

The response contains a backup record with status and ID.

The backup record also retains its `storageKey` after a later restore so agents can track which bundle was used.

## Restore a Backup

```bash
corepack pnpm run dev:cli -- backups list
corepack pnpm run dev:cli -- backups restore --id <backup-id> --yes
```

`--yes` is required because restore replaces current site state and rebuild artifacts.

## What Gets Restored

- content and theme revision state
- live release pointers and per-release published snapshots
- managed asset blobs
- immutable release artifacts

## What To Do After Restore

1. Inspect site state: `corepack pnpm run dev:cli -- site inspect`
2. Review item state: `corepack pnpm run dev:cli -- pages list`, `corepack pnpm run dev:cli -- posts list`, `corepack pnpm run dev:cli -- docs list`, `corepack pnpm run dev:cli -- navigation get`, and `corepack pnpm run dev:cli -- site-settings get`
3. Review backup and release history: `corepack pnpm run dev:cli -- backups list` and `corepack pnpm run dev:cli -- releases list`
4. Build a fresh preview if you plan to edit further
5. Publish again only after verification

After restore, the read surfaces reflect the restored published state again. Later releases or drafts that were created after the backup are removed because the full persisted site state is replaced.
