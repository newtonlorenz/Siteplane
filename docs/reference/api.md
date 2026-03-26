# API Reference

Siteplane exposes a JSON API for agents, SDK clients, and local automation.

## OpenAPI Document

- Local URL: `http://localhost:4000/api/openapi`
- Route: `/api/openapi`
- Format: OpenAPI `3.1.0`

The OpenAPI document covers the JSON API only. The operational UI under `/ops` and the preview/live site delivery routes are intentionally excluded because they serve HTML and static assets rather than JSON contracts.

## Authentication

Authenticated API routes accept either:

- a bearer token issued by `POST /api/auth/bootstrap`
- the `agent_cms_session` cookie created by `POST /api/auth/login`

The CLI uses bearer tokens. The operational UI uses the session cookie.

## Surface Areas

- `auth`: bootstrap, login, logout
- `site`: inspect the current site and live release
- `pages`, `posts`, `docs`: list and upsert structured content
- `navigation`: read and replace the navigation tree
- `site-settings`: read and write the fixed `v0` site settings schema
- `theme`: list, read, and write versioned theme files
- `assets`: list and upload managed assets
- `releases`: create previews, publish live releases, and roll back
- `backups`: create and restore site-level backups

## Current Runtime Notes

- The default local runtime stores state and artifacts on disk under `./storage`.
- The default public quickstart does not require Docker or Postgres.
- The built-in starter content is seeded automatically by the local state store so preview and publish work from a clean clone.

## Related Docs

- [CLI reference](cli.md)
- [Agent getting started](../agents/getting-started.md)
- [Edit, preview, publish workflow](../agents/workflows/edit-preview-publish.md)
- [Backup and restore workflow](../agents/workflows/backup-and-restore.md)
