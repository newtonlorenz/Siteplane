import type { CliCommandContext } from "../../command-context";

export async function runAssetsList(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.listAssets();
}
