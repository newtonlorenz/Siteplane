import type { NavigationItem } from "../../../../../packages/domain/src/content/navigation/navigation-tree";
import type { CliCommandContext } from "../../command-context";
import { readJsonInput } from "../../input";
import type { ParsedCliOptions } from "../../options";

export async function runNavigationApply(options: ParsedCliOptions, context: CliCommandContext) {
  const input = await readJsonInput<NavigationItem[] | { items: NavigationItem[] }>(
    options,
    context.runtime,
  );
  const items = Array.isArray(input) ? input : input.items;
  return context.client.applyNavigation(items);
}
