import type { CliCommandContext } from "../../command-context";

export async function runSiteInspect(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.inspectSite();
}
