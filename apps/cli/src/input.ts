import { readFile } from "node:fs/promises";

import { SiteplaneConfigError } from "../../../packages/sdk/src/errors";
import type { CliRuntime } from "./command-context";
import { type ParsedCliOptions, getStringOption, hasFlag, requireStringOption } from "./options";

async function readPathOrStdin(path: string, runtime: CliRuntime): Promise<string> {
  if (path === "-") {
    return runtime.readStdin();
  }

  return readFile(path, "utf8");
}

export async function readJsonInput<T>(options: ParsedCliOptions, runtime: CliRuntime): Promise<T> {
  const inlineValue = getStringOption(options, "json");
  if (inlineValue) {
    return JSON.parse(inlineValue) as T;
  }

  const inputPath = requireStringOption(options, "input");
  return JSON.parse(await readPathOrStdin(inputPath, runtime)) as T;
}

export async function readTextInput(
  options: ParsedCliOptions,
  runtime: CliRuntime,
): Promise<string> {
  const inlineValue = getStringOption(options, "content");
  if (inlineValue !== undefined) {
    return inlineValue;
  }

  const contentPath = getStringOption(options, "content-file");
  if (contentPath) {
    return readPathOrStdin(contentPath, runtime);
  }

  if (hasFlag(options, "stdin")) {
    return runtime.readStdin();
  }

  throw new SiteplaneConfigError(
    "Theme updates require '--content', '--content-file', or '--stdin'.",
  );
}

export function requireConfirmation(options: ParsedCliOptions, message: string): void {
  if (!hasFlag(options, "yes")) {
    throw new SiteplaneConfigError(message);
  }
}
