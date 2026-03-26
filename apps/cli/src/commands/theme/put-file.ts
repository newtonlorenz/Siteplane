import type { CliCommandContext } from "../../command-context";
import { readTextInput } from "../../input";
import { type ParsedCliOptions, requireStringOption } from "../../options";

export async function runThemePutFile(options: ParsedCliOptions, context: CliCommandContext) {
  const path = requireStringOption(options, "path");
  const content = await readTextInput(options, context.runtime);
  return context.client.putThemeFile(path, content);
}
