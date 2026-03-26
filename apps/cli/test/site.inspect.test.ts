import { describe, expect, it, vi } from "vitest";

import { runCli } from "../src/index";
import { createCapturedRuntime } from "./helpers";

describe("site inspect CLI", () => {
  it("prints a success envelope to stdout", async () => {
    const fetchImpl = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      expect(headers.get("authorization")).toBe("Bearer cli-token");

      return new Response(
        JSON.stringify({
          data: {
            counts: {
              assets: 0,
              docs: 1,
              pages: 3,
              posts: 1,
              themeFiles: 7,
            },
            liveReleaseId: null,
            site: {
              id: "site_primary",
              name: "Primary Site",
              slug: "primary",
            },
          },
          ok: true,
        }),
        {
          headers: {
            "content-type": "application/json",
          },
          status: 200,
        },
      );
    });
    const runtime = await createCapturedRuntime({ fetchImpl });

    try {
      const exitCode = await runCli(
        ["--base-url", "http://cms.test", "--token", "cli-token", "site", "inspect"],
        runtime,
      );

      expect(exitCode).toBe(0);
      expect(JSON.parse(runtime.stdoutText())).toMatchObject({
        data: {
          site: {
            id: "site_primary",
          },
        },
        ok: true,
      });
      expect(runtime.stderrText()).toBe("");
    } finally {
      await runtime.cleanup();
    }
  });
});
