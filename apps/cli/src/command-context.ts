import { homedir } from "node:os";

import type { SiteplaneClient } from "../../../packages/sdk/src/client";
import type { ResolvedSiteplaneClientConfig } from "../../../packages/sdk/src/config";

export interface CliRuntime {
  cwd: string;
  env: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
  homeDir: string;
  readStdin(): Promise<string>;
  stderr: Pick<NodeJS.WriteStream, "write">;
  stdout: Pick<NodeJS.WriteStream, "write">;
}

export interface CliCommandContext {
  client: SiteplaneClient;
  config: ResolvedSiteplaneClientConfig;
  runtime: CliRuntime;
}

function readFromStream(stream: NodeJS.ReadStream): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    stream.on("data", (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    stream.on("end", () => {
      resolve(Buffer.concat(chunks).toString("utf8"));
    });
    stream.on("error", reject);
  });
}

export function createDefaultRuntime(): CliRuntime {
  return {
    cwd: process.cwd(),
    env: process.env,
    fetchImpl: fetch,
    homeDir: homedir(),
    readStdin: () => readFromStream(process.stdin),
    stderr: process.stderr,
    stdout: process.stdout,
  };
}
