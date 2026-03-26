# Edit, Preview, Publish

This is the default safe workflow for agents operating the CMS on behalf of a user.

## 1. Inspect Current State

```bash
corepack pnpm run dev:cli -- site inspect
corepack pnpm run dev:cli -- pages list
corepack pnpm run dev:cli -- posts list
corepack pnpm run dev:cli -- docs list
corepack pnpm run dev:cli -- navigation get
corepack pnpm run dev:cli -- site-settings get
corepack pnpm run dev:cli -- theme list
corepack pnpm run dev:cli -- theme get-file --path pages/page.njk
corepack pnpm run dev:cli -- assets list
corepack pnpm run dev:cli -- releases list
```

The content and theme read surfaces return item views. Use `status`, `currentRevisionId`, and `publishedRevisionId` to understand draft-versus-live state before and after recovery actions.

## 2. Apply Draft Changes

Update a page from JSON:

```bash
corepack pnpm run dev:cli -- pages upsert --input tmp/home-page.json
```

Update site settings from JSON:

```bash
corepack pnpm run dev:cli -- site-settings put --input tmp/site-settings.json
```

`site-settings put` accepts only `title`, `tagline`, and `canonicalUrl` in `v0`. Any unsupported key fails with `invalid_input`.

Update a theme file:

```bash
corepack pnpm run dev:cli -- theme put-file --path pages/page.njk --content-file tmp/page.njk
corepack pnpm run dev:cli -- theme put-file --path assets/scripts/site.js --content-file tmp/site.js
```

Upload an asset:

```bash
corepack pnpm run dev:cli -- assets upload --file tmp/hero.png
```

## 3. Build a Preview

```bash
corepack pnpm run dev:cli -- previews create
```

The command returns a release record with a preview URL. Inspect that URL before publishing.

## 4. Publish

```bash
corepack pnpm run dev:cli -- releases publish
```

This creates a new immutable live release and marks current content/theme/asset revisions as published.

## 5. Roll Back If Needed

```bash
corepack pnpm run dev:cli -- releases rollback --id <release-id> --yes
```

`--yes` is required because rollback changes the live site pointer.

Rollback restores the target release's published pointers. If you made newer draft edits after that release, those drafts still remain current and will show up as `status: "draft"` in item views until you publish again or restore from backup.

## Operational UI

Humans can inspect previews, releases, assets, and backups in the operational UI:

- `/ops/releases`
- `/ops/previews`
- `/ops/assets`
- `/ops/backups`
