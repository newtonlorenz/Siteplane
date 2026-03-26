# Architecture Overview

Siteplane is the open-source website CMS built for agents. The current `v0` architecture has five primary surfaces:

1. `apps/api` for the HTTP API, auth boundary, preview/publish orchestration, and local site delivery
2. `apps/builder` for job entry points that keep preview, publish, backup, and restore work extractable from the API process
3. `apps/cli` for the main agent operator interface
4. `apps/ops-ui` for minimal browser-based operations
5. immutable build artifacts served through preview URLs and the live site root

## Source of Truth

The source of truth is the versioned state store in [`packages/db/src/state.ts`](../../packages/db/src/state.ts).

In the default local runtime, that state store is persisted through the local-disk blob store under `./storage`.

The state store owns:
- structured website content
- theme files
- asset metadata
- revisions
- releases
- backups

Blob storage holds:
- binary assets
- preview artifacts
- live release artifacts
- backup bundles

## Runtime Shape

The default public quickstart is intentionally local-first:

- no Docker is required
- no Postgres database is required
- the API process is enough to run the JSON API, ops UI, preview routes, and live site delivery

The builder app and storage abstraction still exist so the runtime can be split or upgraded later without changing the public operator contract.

## `v0` Constraints

- single-site only
- no visual builder
- no browser-first authoring
- no Git-backed source of truth
- no multi-site management
- no executable theme-side code
