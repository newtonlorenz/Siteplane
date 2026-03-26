import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { createApp } from "../../../apps/api/src/app";

async function startServer() {
  const storageRoot = await mkdtemp(join(tmpdir(), "siteplane-e2e-ui-"));
  const app = await createApp({ storageRoot });

  return {
    app,
    cleanup: async () => {
      await app.close();
      await rm(storageRoot, { force: true, recursive: true });
    },
  };
}

describe("ops UI release management", () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      await cleanups.pop()?.();
    }
  });

  it("serves the releases page to an authenticated session", async () => {
    const server = await startServer();
    cleanups.push(server.cleanup);

    const authResponse = await server.app.inject({
      method: "POST",
      payload: {
        email: "admin@example.com",
        password: "change-me",
      },
      url: "/api/auth/bootstrap",
    });
    const cookie = authResponse.cookies.map((entry) => `${entry.name}=${entry.value}`).join("; ");

    const uiResponse = await server.app.inject({
      headers: {
        cookie,
      },
      method: "GET",
      url: "/ops/releases",
    });

    expect(uiResponse.statusCode).toBe(200);
    expect(uiResponse.body).toContain("Publish current draft");
    expect(uiResponse.body).toContain("Release history");
  });
});
