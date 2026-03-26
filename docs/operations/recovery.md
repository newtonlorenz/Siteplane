# Recovery

## Create a Backup

```bash
corepack pnpm run dev:cli -- backups create
```

Backups capture:

- site state
- managed assets
- release artifacts

## Restore a Backup

```bash
corepack pnpm run dev:cli -- backups restore --id <backup-id> --yes
```

Restore removes current asset and release directories before copying the backed-up versions back into place.

## Recommended Recovery Order

1. Use release rollback for bad publishes.
2. Use backup restore for broader site corruption or accidental destructive changes.
3. Inspect site state and rebuild/publish again only after verification.
