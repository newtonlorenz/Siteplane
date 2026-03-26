import type { PostUpsertInput } from "../../../../../packages/sdk/src/contracts";
import type { CliCommandContext } from "../../command-context";
import { readJsonInput } from "../../input";
import type { ParsedCliOptions } from "../../options";

export async function runPostsUpsert(options: ParsedCliOptions, context: CliCommandContext) {
  const input = await readJsonInput<PostUpsertInput>(options, context.runtime);
  return context.client.upsertPost(input);
}
