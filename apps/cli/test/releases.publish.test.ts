import { describe, expect, it, vi } from "vitest";

import { runCli } from "../src/index";
import { createCapturedRuntime } from "./helpers";

describe("releases publish CLI", () => {
  it("returns the published release envelope", async () => {
    const fetchImpl = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            data: {
              artifactKey: "releases/release_1/site",
              createdAt: "2026-03-25T12:00:00.000Z",
              errorMessage: null,
              id: "release_1",
              kind: "live",
              previewUrl: null,
              siteId: "site_primary",
              source: "publish",
              status: "live",
              updatedAt: "2026-03-25T12:00:05.000Z",
            },
            ok: true,
          }),
          {
            headers: {
              "content-type": "application/json",
            },
            status: 200,
          },
        ),
    );
    const runtime = await createCapturedRuntime({ fetchImpl });

    try {
      const exitCode = await runCli(
        ["--base-url", "http://cms.test", "--token", "cli-token", "releases", "publish"],
        runtime,
      );

      expect(exitCode).toBe(0);
      expect(JSON.parse(runtime.stdoutText())).toMatchObject({
        data: {
          id: "release_1",
          status: "live",
        },
        ok: true,
      });
    } finally {
      await runtime.cleanup();
    }
  });
});
