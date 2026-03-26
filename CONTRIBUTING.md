# Contributing

Thanks for contributing to Siteplane.

Siteplane is the open-source website CMS built for agents. Changes should preserve clear machine-readable workflows, explicit preview and publish operations, and safe recovery paths.

## Before Opening a Pull Request

1. Read [README.md](README.md) and [docs/roadmap.md](docs/roadmap.md).
2. Install dependencies with `corepack pnpm install`.
3. Run `corepack pnpm run check`.
4. Keep changes aligned with the `v0` scope:
   - CLI/API-first
   - operational UI only
   - single-site only
   - no visual builder

## Development Expectations

- Prefer small, coherent pull requests.
- Add or update tests with behavior changes.
- Keep agent-facing contracts machine-readable and stable.
- Avoid widening scope into multi-site, plugin execution, or browser-first authoring.

## Pull Request Notes

- Describe what changed and why.
- Include testing notes.
- Include operational validation notes, even if the answer is "No additional operational monitoring required."
- Include screenshots for UI changes.
