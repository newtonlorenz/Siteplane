import { randomUUID } from "node:crypto";

import type { FastifyInstance } from "fastify";

import { ok } from "../../../../../packages/domain/src/contracts/result-envelope";
import type { ApiContext } from "../../context";
import { requireApiAuth } from "../../plugins/auth";
import { sendError } from "../../plugins/error-envelope";

export async function registerAssetRoutes(app: FastifyInstance, context: ApiContext) {
  app.get("/api/assets", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    return reply.send(ok(await context.repositories.assets.list()));
  });

  app.post("/api/assets/upload", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    const file = await request.file();
    if (!file) {
      return sendError(reply, 400, "invalid_input", "A file upload is required.");
    }

    const buffer = await file.toBuffer();
    const storageKey = `assets/${randomUUID()}/${file.filename}`;
    await context.blobStore.writeBuffer(storageKey, buffer);

    return reply.send(
      ok(
        await context.repositories.assets.create(
          {
            buffer,
            contentType: file.mimetype,
            fileName: file.filename,
          },
          storageKey,
        ),
      ),
    );
  });
}
