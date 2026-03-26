import type { CliCommandContext } from "../../command-context";
import { type ParsedCliOptions, getStringOption, requireStringOption } from "../../options";

export async function runAssetsUpload(options: ParsedCliOptions, context: CliCommandContext) {
  return context.client.uploadAsset(
    requireStringOption(options, "file"),
    getStringOption(options, "content-type"),
  );
}
