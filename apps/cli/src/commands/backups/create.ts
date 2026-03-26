import type { CliCommandContext } from "../../command-context";

export async function runBackupsCreate(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.createBackup();
}
