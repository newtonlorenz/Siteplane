# CLI Reference

The Siteplane CLI is the primary operator surface for agents.

## Defaults

- Output format: JSON
- Local config path: `.siteplane/config.json`
- Default API base URL: `http://localhost:4000`

## First-Run Sequence

```bash
corepack pnpm run dev:api
corepack pnpm run dev:cli -- auth bootstrap --email admin@example.com --password change-me
corepack pnpm run dev:cli -- site inspect
corepack pnpm run dev:cli -- previews create
corepack pnpm run dev:cli -- releases publish
```

## Core Command Groups

- `auth`: bootstrap the first admin user and local token config
- `site`: inspect current counts and live release state
- `pages`, `posts`, `docs`: list and upsert structured content
- `navigation`: read and replace the navigation tree
- `site-settings`: read and write the fixed `v0` site settings contract
- `theme`: list, read, and write versioned theme files
- `assets`: list and upload managed assets
- `previews`: list and create preview releases
- `releases`: list, publish, and roll back live releases
- `backups`: list, create, and restore backups

## Safe Operating Pattern

1. Inspect current state.
2. Apply draft changes.
3. Build a preview.
4. Verify the preview URL.
5. Publish only after verification.
6. Prefer rollback for bad publishes.
7. Prefer backup restore for broader site recovery.

## Related Docs

- [API reference](api.md)
- [Agent guide](../agents/getting-started.md)
- [Roadmap](../roadmap.md)
