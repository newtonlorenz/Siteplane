import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { runCli } from "../src/index";
import { createCapturedRuntime } from "./helpers";

describe("CLI read and configuration commands", () => {
  it("supports list and get flows for agent discovery", async () => {
    const payloads = new Map<string, unknown>([
      ["/api/assets", []],
      ["/api/backups", []],
      ["/api/docs", []],
      ["/api/navigation", []],
      ["/api/pages", []],
      ["/api/posts", []],
      ["/api/previews", []],
      ["/api/releases", []],
      ["/api/site-settings", { data: { title: "Siteplane" }, id: "site_settings" }],
      ["/api/theme-files", []],
    ]);
    const fetchImpl = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      expect(headers.get("authorization")).toBe("Bearer cli-token");

      const url = new URL(String(input));
      return new Response(
        JSON.stringify({
          data: payloads.get(url.pathname) ?? null,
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
    const baseArgs = ["--base-url", "http://cms.test", "--token", "cli-token"];

    try {
      const commands = [
        { argv: ["assets", "list"], path: "/api/assets" },
        { argv: ["backups", "list"], path: "/api/backups" },
        { argv: ["docs", "list"], path: "/api/docs" },
        { argv: ["navigation", "get"], path: "/api/navigation" },
        { argv: ["pages", "list"], path: "/api/pages" },
        { argv: ["posts", "list"], path: "/api/posts" },
        { argv: ["previews", "list"], path: "/api/previews" },
        { argv: ["releases", "list"], path: "/api/releases" },
        { argv: ["site-settings", "get"], path: "/api/site-settings" },
        { argv: ["theme", "list"], path: "/api/theme-files" },
      ];

      for (const command of commands) {
        runtime.resetOutput();
        const exitCode = await runCli([...baseArgs, ...command.argv], runtime);

        expect(exitCode).toBe(0);
        expect(fetchImpl).toHaveBeenLastCalledWith(
          `http://cms.test${command.path}`,
          expect.objectContaining({
            method: "GET",
          }),
        );
        expect(JSON.parse(runtime.stdoutText())).toMatchObject({
          ok: true,
        });
        expect(runtime.stderrText()).toBe("");
      }
    } finally {
      await runtime.cleanup();
    }
  });

  it("writes site settings from JSON input", async () => {
    const fetchImpl = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      expect(headers.get("authorization")).toBe("Bearer cli-token");
      expect(headers.get("content-type")).toBe("application/json");
      expect(init?.method).toBe("PUT");
      expect(init?.body).toBe(
        JSON.stringify({
          canonicalUrl: "https://nocturne-frame.test",
          tagline: "Stories staged like cinema.",
          title: "Nocturne Frame",
        }),
      );

      return new Response(
        JSON.stringify({
          data: {
            data: {
              title: "Nocturne Frame",
            },
            id: "site_settings",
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
    const inputPath = join(runtime.cwd, "site-settings.json");
    await writeFile(
      inputPath,
      JSON.stringify({
        canonicalUrl: "https://nocturne-frame.test",
        tagline: "Stories staged like cinema.",
        title: "Nocturne Frame",
      }),
    );

    try {
      const exitCode = await runCli(
        [
          "--base-url",
          "http://cms.test",
          "--token",
          "cli-token",
          "site-settings",
          "put",
          "--input",
          inputPath,
        ],
        runtime,
      );

      expect(exitCode).toBe(0);
      expect(fetchImpl).toHaveBeenCalledWith(
        "http://cms.test/api/site-settings",
        expect.objectContaining({
          method: "PUT",
        }),
      );
      expect(JSON.parse(runtime.stdoutText())).toMatchObject({
        data: {
          id: "site_settings",
        },
        ok: true,
      });
      expect(runtime.stderrText()).toBe("");
    } finally {
      await runtime.cleanup();
    }
  });
});
