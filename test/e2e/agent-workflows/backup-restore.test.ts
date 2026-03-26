import { afterEach, describe, expect, it } from "vitest";

import { runCli } from "../../../apps/cli/src/index";
import { createCapturedRuntime } from "../../../apps/cli/test/helpers";
import { createE2eHarness, createInjectFetch } from "../helpers";

describe("backup and restore workflow", () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      await cleanups.pop()?.();
    }
  });

  it("creates a backup and restores it through the CLI", async () => {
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
        status: "draft" | "published";
      }>
    ).find((page) => page.id === "page_home");
    runtime.resetOutput();

    expect(firstHome).toMatchObject({
      id: "page_home",
      status: "published",
    });
    expect(firstHome?.publishedRevisionId).toBe(firstHome?.currentRevisionId);

    expect(await runCli(["--base-url", server.baseUrl, "backups", "create"], runtime)).toBe(0);
    const createPayload = JSON.parse(runtime.stdoutText());
    const backupId = createPayload.data.id as string;
    const storageKey = createPayload.data.storageKey as string;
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
            bodyHtml: "<p>Bad publish after the backup.</p>",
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
        ["--base-url", server.baseUrl, "backups", "restore", "--id", backupId, "--yes"],
        runtime,
      ),
    ).toBe(0);
    expect(JSON.parse(runtime.stdoutText())).toMatchObject({
      data: {
        id: backupId,
        status: "restored",
        storageKey,
      },
      ok: true,
    });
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
    const restoredHome = (
      JSON.parse(runtime.stdoutText()).data as Array<{
        currentRevisionId: string;
        id: string;
        publishedRevisionId: string | null;
        status: "draft" | "published";
      }>
    ).find((page) => page.id === "page_home");
    runtime.resetOutput();

    expect(restoredHome).toMatchObject({
      id: "page_home",
      publishedRevisionId: firstHome?.publishedRevisionId,
      status: "published",
    });
    expect(restoredHome?.currentRevisionId).toBe(restoredHome?.publishedRevisionId);

    expect(await runCli(["--base-url", server.baseUrl, "releases", "list"], runtime)).toBe(0);
    const releases = JSON.parse(runtime.stdoutText()).data as Array<{
      id: string;
      status: string;
    }>;

    expect(releases.find((release) => release.id === firstReleaseId)).toMatchObject({
      id: firstReleaseId,
      status: "live",
    });
    expect(releases.find((release) => release.id === secondReleaseId)).toBeUndefined();
  });
});
