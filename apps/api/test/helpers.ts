import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { FastifyInstance } from "fastify";

import { createApp } from "../src/app";

export async function createApiTestHarness() {
  const storageRoot = await mkdtemp(join(tmpdir(), "siteplane-api-"));
  const app = await createApp({
    storageRoot,
  });

  return {
    app,
    cleanup: async () => {
      await app.close();
      await rm(storageRoot, { force: true, recursive: true });
    },
    storageRoot,
  };
}

export async function bootstrapToken(app: FastifyInstance): Promise<string> {
  const response = await app.inject({
    method: "POST",
    payload: {
      email: "admin@example.com",
      password: "change-me",
    },
    url: "/api/auth/bootstrap",
  });
  const payload = response.json();
  return payload.data.token as string;
}

export function bearer(token: string) {
  return {
    authorization: `Bearer ${token}`,
  };
}

export function multipartBody(fileName: string, contentType: string, contents: string) {
  const boundary = "siteplane-boundary";
  const body = `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${fileName}"\r\nContent-Type: ${contentType}\r\n\r\n${contents}\r\n--${boundary}--\r\n`;

  return {
    body,
    headers: {
      "content-length": String(Buffer.byteLength(body)),
      "content-type": `multipart/form-data; boundary=${boundary}`,
    },
  };
}
