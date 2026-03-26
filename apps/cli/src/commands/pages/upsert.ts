import type { PageUpsertInput } from "../../../../../packages/sdk/src/contracts";
import type { CliCommandContext } from "../../command-context";
import { readJsonInput } from "../../input";
import type { ParsedCliOptions } from "../../options";

export async function runPagesUpsert(options: ParsedCliOptions, context: CliCommandContext) {
  const input = await readJsonInput<PageUpsertInput>(options, context.runtime);
  return context.client.upsertPage(input);
}
