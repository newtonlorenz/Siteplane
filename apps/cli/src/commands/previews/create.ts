import type { CliCommandContext } from "../../command-context";

export async function runPreviewsCreate(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.createPreview();
}
