import type { CliCommandContext } from "../../command-context";
import { requireConfirmation } from "../../input";
import { type ParsedCliOptions, requireStringOption } from "../../options";

export async function runBackupsRestore(options: ParsedCliOptions, context: CliCommandContext) {
  requireConfirmation(
    options,
    "Backup restore requires '--yes' because it replaces current site state.",
  );
  return context.client.restoreBackup(requireStringOption(options, "id"));
}
