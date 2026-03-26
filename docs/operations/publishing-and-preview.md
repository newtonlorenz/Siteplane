# Publishing and Preview

## Build a Preview

```bash
corepack pnpm run dev:cli -- previews create
```

The response includes a release ID and preview URL such as `/preview/<release-id>/`.

## Publish the Current Draft

```bash
corepack pnpm run dev:cli -- releases publish
```

Publishing:

- builds an immutable artifact
- marks the release live
- updates published revision pointers for content, theme files, navigation, site settings, and assets

## Roll Back

```bash
corepack pnpm run dev:cli -- releases rollback --id <release-id> --yes
```

Rollback repoints the live site to a prior immutable release.
