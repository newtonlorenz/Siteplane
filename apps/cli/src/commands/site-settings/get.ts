import type { CliCommandContext } from "../../command-context";

export async function runSiteSettingsGet(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.getSiteSettings();
}
