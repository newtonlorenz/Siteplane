import type { SiteSettingsWriteInput } from "../../../../../packages/sdk/src/contracts";
import type { CliCommandContext } from "../../command-context";
import { readJsonInput } from "../../input";
import type { ParsedCliOptions } from "../../options";

export async function runSiteSettingsPut(options: ParsedCliOptions, context: CliCommandContext) {
  const input = await readJsonInput<SiteSettingsWriteInput>(options, context.runtime);
  return context.client.putSiteSettings(input);
}
