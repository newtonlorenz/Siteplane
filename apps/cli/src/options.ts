import { SiteplaneConfigError } from "../../../packages/sdk/src/errors";

export type ParsedCliOptions = Record<string, boolean | string>;

export interface ParsedCliArgs {
  options: ParsedCliOptions;
  positionals: string[];
}

export function parseCliArgs(argv: string[]): ParsedCliArgs {
  const options: ParsedCliOptions = {};
  const positionals: string[] = [];

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token) {
      continue;
    }

    if (!token.startsWith("--")) {
      positionals.push(token);
      continue;
    }

    if (token.startsWith("--no-")) {
      options[token.slice("--no-".length)] = false;
      continue;
    }

    const [rawKey, inlineValue] = token.slice(2).split("=", 2);
    const key = rawKey ?? "";
    if (!key) {
      continue;
    }
    if (inlineValue !== undefined) {
      options[key] = inlineValue;
      continue;
    }

    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      options[key] = true;
      continue;
    }

    options[key] = next;
    index += 1;
  }

  return { options, positionals };
}

export function getStringOption(options: ParsedCliOptions, name: string): string | undefined {
  const value = options[name];
  return typeof value === "string" ? value : undefined;
}

export function requireStringOption(options: ParsedCliOptions, name: string): string {
  const value = getStringOption(options, name);
  if (!value) {
    throw new SiteplaneConfigError(`Missing required option '--${name}'.`);
  }
  return value;
}

export function hasFlag(options: ParsedCliOptions, name: string): boolean {
  return options[name] === true;
}
