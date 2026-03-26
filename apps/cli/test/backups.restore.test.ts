import { describe, expect, it, vi } from "vitest";

import { runCli } from "../src/index";
import { createCapturedRuntime } from "./helpers";

describe("backups restore CLI", () => {
  it("requires explicit confirmation", async () => {
    const runtime = await createCapturedRuntime({
      fetchImpl: vi.fn(),
    });

    try {
      const exitCode = await runCli(
        [
          "--base-url",
          "http://cms.test",
          "--token",
          "cli-token",
          "backups",
          "restore",
          "--id",
          "backup_1",
        ],
        runtime,
      );

      expect(exitCode).toBe(1);
      expect(JSON.parse(runtime.stderrText())).toMatchObject({
        error: {
          code: "invalid_input",
        },
        ok: false,
      });
    } finally {
      await runtime.cleanup();
    }
  });
});
