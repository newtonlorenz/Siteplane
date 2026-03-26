import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { FastifyInstance } from "fastify";

import { createApp } from "../../apps/api/src/app";

export async function createE2eHarness() {
  const storageRoot = await mkdtemp(join(tmpdir(), "siteplane-e2e-"));
  const app = await createApp({ storageRoot });

  return {
    app,
    baseUrl: "http://siteplane.test",
    cleanup: async () => {
      await app.close();
      await rm(storageRoot, { force: true, recursive: true });
    },
  };
}

export function createInjectFetch(app: FastifyInstance): typeof fetch {
  return async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const parsed = new URL(url, "http://siteplane.test");
    const headers = new Headers(init?.headers);
    let payload: string | undefined;

    if (typeof init?.body === "string") {
      payload = init.body;
    }

    const response = await app.inject({
      headers: Object.fromEntries(headers.entries()),
      method: init?.method ?? "GET",
      payload,
      url: `${parsed.pathname}${parsed.search}`,
    });

    return new Response(response.body, {
      headers: response.headers as HeadersInit,
      status: response.statusCode,
    });
  };
}
