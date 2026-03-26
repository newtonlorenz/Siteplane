import { afterEach, describe, expect, it } from "vitest";

import { runCli } from "../../apps/cli/src/index";
import { createCapturedRuntime } from "../../apps/cli/test/helpers";
import { createE2eHarness, createInjectFetch } from "./helpers";

describe("public quickstart", () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      await cleanups.pop()?.();
    }
  });

  it("supports the documented first-run flow from a clean workspace", async () => {
    const server = await createE2eHarness();
    cleanups.push(server.cleanup);
    const runtime = await createCapturedRuntime({
      fetchImpl: createInjectFetch(server.app),
    });
    cleanups.push(runtime.cleanup);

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
    expect(JSON.parse(runtime.stdoutText())).toMatchObject({
      data: {
        token: expect.any(String),
        user: {
          email: "admin@example.com",
        },
      },
      ok: true,
    });

    runtime.resetOutput();
    expect(await runCli(["--base-url", server.baseUrl, "site", "inspect"], runtime)).toBe(0);
    expect(JSON.parse(runtime.stdoutText())).toMatchObject({
      data: {
        counts: {
          docs: 1,
          pages: 3,
          posts: 1,
        },
        liveReleaseId: null,
        site: {
          id: "site_primary",
          name: "Primary Site",
        },
      },
      ok: true,
    });

    runtime.resetOutput();
    expect(await runCli(["--base-url", server.baseUrl, "previews", "create"], runtime)).toBe(0);
    const previewPayload = JSON.parse(runtime.stdoutText());
    const previewId = previewPayload.data.id as string;
    expect(previewPayload).toMatchObject({
      data: {
        id: expect.any(String),
        kind: "preview",
        previewUrl: expect.stringContaining("/preview/"),
        status: "ready",
      },
      ok: true,
    });

    const previewResponse = await server.app.inject({
      method: "GET",
      url: `/preview/${previewId}`,
    });
    expect(previewResponse.statusCode).toBe(200);
    expect(previewResponse.body).toContain("Welcome to Siteplane.");

    runtime.resetOutput();
    expect(await runCli(["--base-url", server.baseUrl, "releases", "publish"], runtime)).toBe(0);
    expect(JSON.parse(runtime.stdoutText())).toMatchObject({
      data: {
        kind: "live",
        status: "live",
      },
      ok: true,
    });

    const liveResponse = await server.app.inject({
      method: "GET",
      url: "/",
    });
    expect(liveResponse.statusCode).toBe(200);
    expect(liveResponse.body).toContain("Welcome to Siteplane.");
  });
});
