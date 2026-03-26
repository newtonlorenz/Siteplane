import type { CliCommandContext } from "../../command-context";
import { requireConfirmation } from "../../input";
import { type ParsedCliOptions, requireStringOption } from "../../options";

export async function runReleasesRollback(options: ParsedCliOptions, context: CliCommandContext) {
  requireConfirmation(
    options,
    "Release rollback requires '--yes' because it changes the live site pointer.",
  );
  return context.client.rollbackRelease(requireStringOption(options, "id"));
}
