import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { loadClientConfig, resolveConfigPath, saveClientConfig } from "../src/config";

describe("siteplane config", () => {
  const cleanups: string[] = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      const path = cleanups.pop();
      if (path) {
        await rm(path, { force: true, recursive: true });
      }
    }
  });

  async function createTempRoot() {
    const root = await mkdtemp(join(tmpdir(), "siteplane-sdk-"));
    cleanups.push(root);
    return root;
  }

  it("uses the siteplane local config path by default", async () => {
    const root = await createTempRoot();
    const configPath = await resolveConfigPath({
      cwd: root,
      homeDir: join(root, "home"),
    });

    expect(configPath).toBe(join(root, ".siteplane/config.json"));
  });

  it("loads config from the siteplane local path", async () => {
    const root = await createTempRoot();
    const configDir = join(root, ".siteplane");
    await mkdir(configDir, { recursive: true });
    await writeFile(
      join(configDir, "config.json"),
      `${JSON.stringify({ baseUrl: "http://loaded.test/", token: "abc123" })}\n`,
      "utf8",
    );

    await expect(
      loadClientConfig({
        cwd: root,
        env: {},
        homeDir: join(root, "home"),
      }),
    ).resolves.toMatchObject({
      baseUrl: "http://loaded.test",
      configPath: join(root, ".siteplane/config.json"),
      token: "abc123",
    });
  });

  it("writes config to the siteplane local path", async () => {
    const root = await createTempRoot();

    await expect(
      saveClientConfig(
        {
          baseUrl: "http://saved.test/",
          token: "xyz789",
        },
        {
          cwd: root,
          homeDir: join(root, "home"),
        },
      ),
    ).resolves.toMatchObject({
      baseUrl: "http://saved.test",
      configPath: join(root, ".siteplane/config.json"),
      token: "xyz789",
    });
  });
});
