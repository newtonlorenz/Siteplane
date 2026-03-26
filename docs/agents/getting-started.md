# Siteplane Agent Guide

Siteplane is designed for agent operators first. The primary control surface is the CLI and JSON API.

The default local runtime stores state and artifacts on disk under `./storage`. A database is not required for the default quickstart.

## Start the API

```bash
corepack pnpm run dev:api
```

The API defaults to `http://localhost:4000`.

Reference surfaces:

- OpenAPI document: `http://localhost:4000/api/openapi`
- CLI reference: [`../reference/cli.md`](../reference/cli.md)
- API reference: [`../reference/api.md`](../reference/api.md)

## Bootstrap Auth

```bash
corepack pnpm run dev:cli -- auth bootstrap --email admin@example.com --password change-me
```

That command:

- creates the first admin user if needed
- issues a personal access token
- saves local CLI config to `.siteplane/config.json`

## Inspect Current State

```bash
corepack pnpm run dev:cli -- site inspect
corepack pnpm run dev:cli -- pages list
corepack pnpm run dev:cli -- posts list
corepack pnpm run dev:cli -- docs list
corepack pnpm run dev:cli -- navigation get
corepack pnpm run dev:cli -- site-settings get
corepack pnpm run dev:cli -- theme list
corepack pnpm run dev:cli -- theme get-file --path layouts/base.njk
corepack pnpm run dev:cli -- assets list
corepack pnpm run dev:cli -- previews list
corepack pnpm run dev:cli -- releases list
corepack pnpm run dev:cli -- backups list
```

All CLI output is JSON by default.

Read-oriented commands return item views with `status`, `currentRevisionId`, and `publishedRevisionId` so agents can distinguish current draft state from the live published state.

## Make Changes

Structured content updates use JSON input files.

```bash
corepack pnpm run dev:cli -- pages upsert --input tmp/home-page.json
corepack pnpm run dev:cli -- posts upsert --input tmp/post.json
corepack pnpm run dev:cli -- docs upsert --input tmp/doc.json
corepack pnpm run dev:cli -- navigation apply --input tmp/navigation.json
corepack pnpm run dev:cli -- site-settings put --input tmp/site-settings.json
```

`site-settings put` uses a fixed schema in `v0`. Accepted keys are `title`, `tagline`, and `canonicalUrl`. Unsupported keys fail with `invalid_input` instead of being dropped silently.

Theme edits use path + content.

```bash
corepack pnpm run dev:cli -- theme put-file --path pages/page.njk --content-file tmp/page.njk
corepack pnpm run dev:cli -- theme put-file --path assets/scripts/site.js --content-file tmp/site.js
```

Assets upload from a file path.

```bash
corepack pnpm run dev:cli -- assets upload --file tmp/logo.png
```

## Safe Release Flow

1. Inspect current site state.
2. Apply content or theme changes.
3. Build a preview: `corepack pnpm run dev:cli -- previews create`
4. Verify the returned preview URL.
5. Publish: `corepack pnpm run dev:cli -- releases publish`
6. If needed, roll back to a prior release with `--yes`.

After rollback, `releases list`, `pages list`, `posts list`, `docs list`, `navigation get`, and `site-settings get` reflect the restored live published pointers. Newer draft revisions can still remain ahead, so a rolled-back item may show `status: "draft"` with an older `publishedRevisionId`.

For full workflow details, see:

- [Edit, preview, publish](workflows/edit-preview-publish.md)
- [Backup and restore](workflows/backup-and-restore.md)
