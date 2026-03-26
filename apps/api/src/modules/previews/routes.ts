import type { FastifyInstance } from "fastify";

import { ok } from "../../../../../packages/domain/src/contracts/result-envelope";
import { runPreviewBuild } from "../../../../builder/src/jobs/build-preview";
import type { ApiContext } from "../../context";
import { requireApiAuth } from "../../plugins/auth";
import { sendError } from "../../plugins/error-envelope";

export async function registerPreviewRoutes(app: FastifyInstance, context: ApiContext) {
  app.get("/api/previews", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    const releases = await context.repositories.releases.list();
    return reply.send(ok(releases.filter((release) => release.kind === "preview")));
  });

  app.post("/api/previews", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    const release = await context.repositories.releases.create("preview", "preview");

    try {
      const built = await runPreviewBuild(context.blobStore, context.stateStore, release.id);
      const ready = await context.repositories.releases.markReady(
        release.id,
        built.artifactKey,
        built.previewUrl,
      );
      return reply.send(ok(ready));
    } catch (error) {
      await context.repositories.releases.markFailed(
        release.id,
        error instanceof Error ? error.message : "Preview build failed.",
      );
      return sendError(
        reply,
        500,
        "conflict",
        error instanceof Error ? error.message : "Preview build failed.",
      );
    }
  });
}
