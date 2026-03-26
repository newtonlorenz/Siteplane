# Roadmap

Siteplane is an early `v0` release focused on one job: giving agents a reliable control plane for operating a website.

## Shipped in `v0`

- JSON-first API for content, theme files, assets, previews, releases, and backups
- CLI-first operator workflows with local config under `.siteplane/config.json`
- Built-in static rendering, preview, publish, rollback, backup, and restore flows
- Minimal operational UI for release, recovery, and asset workflows
- Starter site content and theme files for a working first run

## Current Boundaries

- single-site only
- operational UI only, not a full browser authoring console
- local-disk runtime by default for the quickstart path
- no visual builder
- no Git-backed source of truth

## Near-Term Priorities

- richer lifecycle operations for retiring or archiving content safely
- stronger summary and discovery surfaces for larger sites
- clearer deployment and self-hosting guidance beyond local development
- public release/versioning workflow for packages and distribution artifacts

## What Success Looks Like

Siteplane should feel predictable to both human maintainers and agent operators:

- every core workflow has a stable machine-readable contract
- preview happens before publish
- rollback and restore are first-class recovery tools
- a fresh clone can get from install to first publish quickly
