import type { CliCommandContext } from "../../command-context";

export async function runNavigationGet(
  _options: Record<string, boolean | string>,
  context: CliCommandContext,
) {
  return context.client.getNavigation();
}
