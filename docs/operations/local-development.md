# Local Development

## Start the Stack

Siteplane `v0` is intentionally simple. The default local runtime does not require Docker or Postgres.

The API process owns the JSON API, preview builds, publish promotion, site delivery, and the operational UI. State, assets, previews, releases, and backups are stored on disk under `./storage` by default.

```bash
corepack pnpm install
corepack pnpm run dev:api
```

The default API URL is `http://localhost:4000`.

## Reference Surfaces

- OpenAPI document: `http://localhost:4000/api/openapi`
- CLI reference: [`docs/reference/cli.md`](../reference/cli.md)
- API reference: [`docs/reference/api.md`](../reference/api.md)
- Starter site anatomy: [`examples/starter-site/README.md`](../../examples/starter-site/README.md)

## Bootstrap Auth

```bash
corepack pnpm run dev:cli -- auth bootstrap --email admin@example.com --password change-me
```

That creates `.siteplane/config.json` locally.

## Useful Development Commands

```bash
corepack pnpm run check
corepack pnpm run smoke:public
corepack pnpm run test
corepack pnpm run lint
corepack pnpm run typecheck
```

## Local URLs

- API spec: `http://localhost:4000/api/openapi`
- Ops UI: `http://localhost:4000/ops/login`
- Live site: `http://localhost:4000/`
