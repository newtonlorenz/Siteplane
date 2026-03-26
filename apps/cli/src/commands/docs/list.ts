import type { CliCommandContext } from "../../command-context";

export async function runDocsList(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.listDocs();
}
