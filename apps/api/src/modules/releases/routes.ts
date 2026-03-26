import type { FastifyInstance } from "fastify";

import { ok } from "../../../../../packages/domain/src/contracts/result-envelope";
import { rollbackLiveRelease } from "../../../../../packages/render/src/releases/rollback-live-release";
import { runPublishRelease } from "../../../../builder/src/jobs/publish-release";
import type { ApiContext } from "../../context";
import { requireApiAuth } from "../../plugins/auth";
import { sendError } from "../../plugins/error-envelope";

export async function registerReleaseRoutes(app: FastifyInstance, context: ApiContext) {
  app.get("/api/releases", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    return reply.send(ok(await context.repositories.releases.list()));
  });

  app.post("/api/releases/publish", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    const release = await context.repositories.releases.create("live", "publish");

    try {
      const published = await runPublishRelease(
        context.blobStore,
        context.stateStore,
        context.repositories.releases,
        release.id,
      );
      return reply.send(ok(published));
    } catch (error) {
      await context.repositories.releases.markFailed(
        release.id,
        error instanceof Error ? error.message : "Publish failed.",
      );
      return sendError(
        reply,
        500,
        "conflict",
        error instanceof Error ? error.message : "Publish failed.",
      );
    }
  });

  app.post<{ Params: { id: string } }>("/api/releases/:id/rollback", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    try {
      return reply.send(
        ok(await rollbackLiveRelease(context.repositories.releases, request.params.id)),
      );
    } catch (error) {
      return sendError(
        reply,
        400,
        "invalid_release_transition",
        error instanceof Error ? error.message : "Rollback failed.",
      );
    }
  });
}
