import type { CliCommandContext } from "../../command-context";

export async function runReleasesPublish(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.publishRelease();
}
