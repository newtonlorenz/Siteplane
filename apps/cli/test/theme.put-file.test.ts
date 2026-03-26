import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { runCli } from "../src/index";
import { createCapturedRuntime } from "./helpers";

describe("theme put-file CLI", () => {
  it("reads file content and sends a JSON write request", async () => {
    const fetchImpl = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
      expect(init?.method).toBe("PUT");
      expect(JSON.parse(String(init?.body))).toMatchObject({
        content: "<article>Updated</article>\n",
        path: "pages/page.njk",
      });

      return new Response(
        JSON.stringify({
          data: {
            currentRevisionId: "rev_2",
            data: {
              content: "<article>Updated</article>\n",
              kind: "template",
              path: "pages/page.njk",
            },
            id: "pages/page.njk",
            revisions: [],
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
    const themePath = join(runtime.cwd, "page.njk");
    await writeFile(themePath, "<article>Updated</article>\n", "utf8");

    try {
      const exitCode = await runCli(
        [
          "--base-url",
          "http://cms.test",
          "--token",
          "cli-token",
          "theme",
          "put-file",
          "--path",
          "pages/page.njk",
          "--content-file",
          themePath,
        ],
        runtime,
      );

      expect(exitCode).toBe(0);
      expect(JSON.parse(runtime.stdoutText()).ok).toBe(true);
    } finally {
      await runtime.cleanup();
    }
  });

  it("writes JavaScript theme assets through the same JSON contract", async () => {
    const fetchImpl = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
      expect(init?.method).toBe("PUT");
      expect(JSON.parse(String(init?.body))).toMatchObject({
        content: 'document.body.dataset.scene = "ready";\n',
        path: "assets/scripts/site.js",
      });

      return new Response(
        JSON.stringify({
          data: {
            currentRevisionId: "rev_js",
            data: {
              content: 'document.body.dataset.scene = "ready";\n',
              kind: "asset",
              path: "assets/scripts/site.js",
            },
            id: "assets/scripts/site.js",
            revisions: [],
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
    const themePath = join(runtime.cwd, "site.js");
    await writeFile(themePath, 'document.body.dataset.scene = "ready";\n', "utf8");

    try {
      const exitCode = await runCli(
        [
          "--base-url",
          "http://cms.test",
          "--token",
          "cli-token",
          "theme",
          "put-file",
          "--path",
          "assets/scripts/site.js",
          "--content-file",
          themePath,
        ],
        runtime,
      );

      expect(exitCode).toBe(0);
      expect(JSON.parse(runtime.stdoutText()).ok).toBe(true);
    } finally {
      await runtime.cleanup();
    }
  });
});
