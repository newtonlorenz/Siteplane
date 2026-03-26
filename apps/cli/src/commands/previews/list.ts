import type { CliCommandContext } from "../../command-context";

export async function runPreviewsList(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.listPreviews();
}
