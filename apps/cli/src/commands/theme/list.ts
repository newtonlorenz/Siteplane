import type { CliCommandContext } from "../../command-context";

export async function runThemeList(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.listThemeFiles();
}
