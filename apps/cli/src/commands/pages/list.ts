import type { CliCommandContext } from "../../command-context";

export async function runPagesList(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.listPages();
}
