import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { CliRuntime } from "../src/command-context";

export interface CapturedRuntime extends CliRuntime {
  cleanup(): Promise<void>;
  resetOutput(): void;
  stderrText(): string;
  stdoutText(): string;
}

export async function createCapturedRuntime(
  overrides: Partial<CliRuntime> = {},
): Promise<CapturedRuntime> {
  const root = await mkdtemp(join(tmpdir(), "siteplane-cli-"));
  let stdout = "";
  let stderr = "";

  return {
    cleanup: () => rm(root, { force: true, recursive: true }),
    cwd: overrides.cwd ?? root,
    env: overrides.env ?? {},
    fetchImpl: overrides.fetchImpl,
    homeDir: overrides.homeDir ?? root,
    readStdin: overrides.readStdin ?? (async () => ""),
    resetOutput: () => {
      stderr = "";
      stdout = "";
    },
    stderr: overrides.stderr ?? {
      write(chunk: string) {
        stderr += chunk;
        return true;
      },
    },
    stderrText: () => stderr,
    stdout: overrides.stdout ?? {
      write(chunk: string) {
        stdout += chunk;
        return true;
      },
    },
    stdoutText: () => stdout,
  };
}
