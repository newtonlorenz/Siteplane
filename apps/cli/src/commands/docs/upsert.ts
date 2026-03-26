import type { DocUpsertInput } from "../../../../../packages/sdk/src/contracts";
import type { CliCommandContext } from "../../command-context";
import { readJsonInput } from "../../input";
import type { ParsedCliOptions } from "../../options";

export async function runDocsUpsert(options: ParsedCliOptions, context: CliCommandContext) {
  const input = await readJsonInput<DocUpsertInput>(options, context.runtime);
  return context.client.upsertDoc(input);
}
