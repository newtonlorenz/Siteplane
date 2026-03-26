import type { CliCommandContext } from "../../command-context";

export async function runReleasesList(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.listReleases();
}
