# Site Lifecycle

## Authoring Model

- agents and API clients manage content, theme files, and assets
- humans use a minimal UI for operational tasks only
- item edits create revisions

## Preview Flow

1. a draft change is made
2. a preview release is requested
3. the builder materializes a workspace from current draft state
4. the static renderer creates an immutable preview artifact
5. the preview artifact receives a preview URL

## Publish Flow

1. a publish is requested
2. the builder creates a new immutable release artifact
3. the live release pointer moves to that release
4. history remains append-only

## Recovery Flow

- item restore creates a new draft from a previous item revision
- site rollback points live delivery at an older release
- backup restore rebuilds site state from an explicit backup artifact
