import { describe, expect, it, vi } from "vitest";

import { runCli } from "../src/index";
import { createCapturedRuntime } from "./helpers";

describe("CLI output contract", () => {
  it("prints JSON errors for unknown commands", async () => {
    const runtime = await createCapturedRuntime({
      fetchImpl: vi.fn(),
    });

    try {
      const exitCode = await runCli(["nonsense", "command"], runtime);

      expect(exitCode).toBe(1);
      expect(() => JSON.parse(runtime.stderrText())).not.toThrow();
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
