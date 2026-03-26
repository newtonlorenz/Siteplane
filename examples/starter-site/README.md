# Starter Site

This directory documents the starter content and theme shape that Siteplane ships with by default.

The local `v0` runtime seeds its initial state internally from the state store, but these files mirror that built-in starting point so contributors can inspect the expected content and theme structure without digging through seed code.

## Structure

- `content/pages/`: marketing pages and index pages
- `content/posts/`: blog post records
- `content/docs/`: docs records
- `theme/layouts/`: shared Nunjucks layouts
- `theme/pages/`: per-record templates
- `theme/assets/`: static theme assets such as stylesheets

## What To Learn Here

- Structured content records carry IDs, slugs, paths, titles, and body content.
- Theme files are versioned separately from structured content.
- Siteplane renders structured records into templates during preview and publish builds.

## Related Docs

- [README quickstart](../../README.md)
- [Agent guide](../../docs/agents/getting-started.md)
- [Edit, preview, publish workflow](../../docs/agents/workflows/edit-preview-publish.md)
