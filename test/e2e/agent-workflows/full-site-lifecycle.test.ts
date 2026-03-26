import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { runCli } from "../../../apps/cli/src/index";
import { createCapturedRuntime } from "../../../apps/cli/test/helpers";
import { createE2eHarness, createInjectFetch } from "../helpers";

describe("full site lifecycle", () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      await cleanups.pop()?.();
    }
  });

  it("bootstraps, edits, previews, publishes, and serves the live site", async () => {
    const server = await createE2eHarness();
    cleanups.push(server.cleanup);
    const runtime = await createCapturedRuntime({
      fetchImpl: createInjectFetch(server.app),
    });
    cleanups.push(runtime.cleanup);
    const pagePath = join(runtime.cwd, "home.json");
    await writeFile(
      pagePath,
      `${JSON.stringify(
        {
          bodyHtml: "<p>Previewed and published.</p>",
          id: "page_home",
          path: "/",
          siteId: "site_primary",
          slug: "home",
          template: "page",
          title: "Home",
        },
        null,
        2,
      )}\n`,
      "utf8",
    );

    expect(
      await runCli(
        [
          "--base-url",
          server.baseUrl,
          "auth",
          "bootstrap",
          "--email",
          "admin@example.com",
          "--password",
          "change-me",
        ],
        runtime,
      ),
    ).toBe(0);

    expect(
      await runCli(["--base-url", server.baseUrl, "pages", "upsert", "--input", pagePath], runtime),
    ).toBe(0);

    expect(await runCli(["--base-url", server.baseUrl, "previews", "create"], runtime)).toBe(0);
    expect(await runCli(["--base-url", server.baseUrl, "releases", "publish"], runtime)).toBe(0);

    const liveResponse = await server.app.inject({
      method: "GET",
      url: "/",
    });
    expect(liveResponse.body).toContain("Previewed and published.");
  });
});
