import { afterEach, describe, expect, it } from "vitest";

import { runCli } from "../../../apps/cli/src/index";
import { createCapturedRuntime } from "../../../apps/cli/test/helpers";
import { createE2eHarness, createInjectFetch } from "../helpers";

describe("release rollback workflow", () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      await cleanups.pop()?.();
    }
  });

  it("restores the live release while leaving the newer draft revision in place", async () => {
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
    runtime.resetOutput();

    expect(await runCli(["--base-url", server.baseUrl, "releases", "publish"], runtime)).toBe(0);
    const firstReleaseId = JSON.parse(runtime.stdoutText()).data.id as string;
    runtime.resetOutput();

    expect(await runCli(["--base-url", server.baseUrl, "pages", "list"], runtime)).toBe(0);
    const firstHome = (
      JSON.parse(runtime.stdoutText()).data as Array<{
        currentRevisionId: string;
        data: Record<string, unknown>;
        id: string;
        publishedRevisionId: string | null;
      }>
    ).find((page) => page.id === "page_home");
    runtime.resetOutput();

    expect(firstHome).toBeTruthy();
    expect(firstHome?.publishedRevisionId).toBe(firstHome?.currentRevisionId);

    expect(
      await runCli(
        [
          "--base-url",
          server.baseUrl,
          "pages",
          "upsert",
          "--json",
          JSON.stringify({
            ...firstHome?.data,
            bodyHtml: "<p>Second live release.</p>",
          }),
        ],
        runtime,
      ),
    ).toBe(0);
    runtime.resetOutput();

    expect(await runCli(["--base-url", server.baseUrl, "releases", "publish"], runtime)).toBe(0);
    const secondReleaseId = JSON.parse(runtime.stdoutText()).data.id as string;
    runtime.resetOutput();

    expect(
      await runCli(
        [
          "--base-url",
          server.baseUrl,
          "pages",
          "upsert",
          "--json",
          JSON.stringify({
            ...firstHome?.data,
            bodyHtml: "<p>Current draft after rollback.</p>",
          }),
        ],
        runtime,
      ),
    ).toBe(0);
    runtime.resetOutput();

    expect(
      await runCli(
        ["--base-url", server.baseUrl, "releases", "rollback", "--id", firstReleaseId, "--yes"],
        runtime,
      ),
    ).toBe(0);
    runtime.resetOutput();

    expect(await runCli(["--base-url", server.baseUrl, "site", "inspect"], runtime)).toBe(0);
    expect(JSON.parse(runtime.stdoutText())).toMatchObject({
      data: {
        liveReleaseId: firstReleaseId,
      },
      ok: true,
    });
    runtime.resetOutput();

    expect(await runCli(["--base-url", server.baseUrl, "pages", "list"], runtime)).toBe(0);
    const rolledBackHome = (
      JSON.parse(runtime.stdoutText()).data as Array<{
        currentRevisionId: string;
        id: string;
        publishedRevisionId: string | null;
        status: "draft" | "published";
      }>
    ).find((page) => page.id === "page_home");
    runtime.resetOutput();

    expect(rolledBackHome).toMatchObject({
      id: "page_home",
      publishedRevisionId: firstHome?.publishedRevisionId,
      status: "draft",
    });
    expect(rolledBackHome?.currentRevisionId).not.toBe(rolledBackHome?.publishedRevisionId);

    expect(await runCli(["--base-url", server.baseUrl, "releases", "list"], runtime)).toBe(0);
    const releases = JSON.parse(runtime.stdoutText()).data as Array<{
      id: string;
      status: string;
    }>;

    expect(releases.find((release) => release.id === firstReleaseId)).toMatchObject({
      id: firstReleaseId,
      status: "live",
    });
    expect(releases.find((release) => release.id === secondReleaseId)).toMatchObject({
      id: secondReleaseId,
      status: "rolled_back",
    });
  });
});
