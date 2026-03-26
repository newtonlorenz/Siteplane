# Siteplane

The open-source website CMS built for agents.

Siteplane gives agents a reliable control plane for marketing sites, blogs, and docs. Manage structured content, theme files, and assets through stable CLI/API workflows, then preview, publish, roll back, back up, and restore with explicit, machine-readable operations.

Siteplane is not a visual builder or a generic headless CMS. It is a website CMS with built-in rendering, release management, and a minimal operational UI.

## Why Siteplane

- CLI/API-first workflows that agents can inspect and operate
- Built-in previews, immutable releases, rollback, backup, and restore
- Structured content plus first-class theme and asset management
- Marketing-first site model with blog and docs support in `v0`
- Minimal ops UI for release, recovery, and asset workflows
- Self-hostable `v0` with first-party agent guidance in the repo

## Current Status

The first working `v0` slice is in place. The repo includes:

- a JSON-first Fastify API in [apps/api/src/server.ts](apps/api/src/server.ts)
- a local-disk-backed persistence and artifact pipeline under [packages/db/src/state.ts](packages/db/src/state.ts) and [packages/render/src/eleventy/build-site.ts](packages/render/src/eleventy/build-site.ts)
- a deterministic agent CLI in [apps/cli/src/index.ts](apps/cli/src/index.ts)
- a small operational UI under `/ops`
- seed site content and theme files so preview/publish flows work immediately

The default local runtime is local-first: no Docker or Postgres is required for the quickstart path, and state plus artifacts live under `./storage`.

See [Roadmap](docs/roadmap.md) for shipped capabilities, current limits, and near-term priorities.

## Product Shape

- Agent-first operations with stable machine-readable contracts
- Structured website content plus editable theme files
- Built-in preview, publish, rollback, backup, and restore flows
- Internal version history as the source of truth
- Single-site `v0`, with a future multi-site path
- Operational UI only, not a full authoring console

## What Siteplane Is Not

- not a drag-and-drop or visual page builder
- not browser-first content authoring
- not Git-backed source of truth
- not a multi-site platform in `v0`
- not a generic content kernel without publishing ownership

## Workspace Layout

```text
apps/
  api/       HTTP API
  builder/   asynchronous preview/publish/backup worker
  cli/       primary agent operator surface
  ops-ui/    minimal browser UI for operations
packages/
  db/        persistence and repository layer
  domain/    shared product and lifecycle contracts
  render/    static site build and release pipeline
  sdk/       shared API client and transport logic
  storage/   blob storage abstraction
docs/
  agents/      operator workflows and onboarding
  architecture/
  operations/
  reference/
```

## Getting Started

1. Install dependencies: `corepack pnpm install`
2. Start the API: `corepack pnpm run dev:api`
3. Bootstrap auth and save a local CLI config:
   `corepack pnpm run dev:cli -- auth bootstrap --email admin@example.com --password change-me`
4. Inspect the site:
   `corepack pnpm run dev:cli -- site inspect`
5. Create a preview:
   `corepack pnpm run dev:cli -- previews create`
6. Publish the current draft:
   `corepack pnpm run dev:cli -- releases publish`
7. Open the live site at `http://localhost:4000/`

The CLI stores local auth config in `.siteplane/config.json` by default. Draft assets, previews, releases, and backups are stored under `storage/`.

If you want one smoke test that matches the public quickstart, run `corepack pnpm run smoke:public`.

## References

- [API reference](docs/reference/api.md)
- [CLI reference](docs/reference/cli.md)
- [Starter site anatomy](examples/starter-site/README.md)

## Agent Onboarding

- [Agent getting started](docs/agents/getting-started.md)
- [Edit, preview, publish workflow](docs/agents/workflows/edit-preview-publish.md)
- [Backup and restore workflow](docs/agents/workflows/backup-and-restore.md)
- [Roadmap](docs/roadmap.md)

## Architecture

- [Architecture overview](docs/architecture/overview.md)
- [Site lifecycle](docs/architecture/site-lifecycle.md)
- [Local development](docs/operations/local-development.md)

## Open Source

The project is intended for public development on GitHub. See:

- [Contributing](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security Policy](SECURITY.md)
- [Support](SUPPORT.md)
