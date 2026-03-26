import type { CliCommandContext } from "../../command-context";

export async function runBackupsList(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.listBackups();
}
