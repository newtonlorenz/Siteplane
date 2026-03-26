import type { CliCommandContext } from "../../command-context";

export async function runPostsList(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.listPosts();
}
