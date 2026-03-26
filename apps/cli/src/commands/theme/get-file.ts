import type { CliCommandContext } from "../../command-context";
import { type ParsedCliOptions, requireStringOption } from "../../options";

export async function runThemeGetFile(options: ParsedCliOptions, context: CliCommandContext) {
  return context.client.getThemeFile(requireStringOption(options, "path"));
}
