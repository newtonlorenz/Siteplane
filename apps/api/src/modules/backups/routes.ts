import type { FastifyInstance } from "fastify";

import { ok } from "../../../../../packages/domain/src/contracts/result-envelope";
import { runCreateBackup } from "../../../../builder/src/jobs/create-backup";
import { runRestoreBackup } from "../../../../builder/src/jobs/restore-backup";
import type { ApiContext } from "../../context";
import { requireApiAuth } from "../../plugins/auth";
import { sendError } from "../../plugins/error-envelope";

export async function registerBackupRoutes(app: FastifyInstance, context: ApiContext) {
  app.get("/api/backups", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    return reply.send(ok(await context.repositories.backups.list()));
  });

  app.post("/api/backups", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    const backup = await context.repositories.backups.create();
    try {
      const ready = await runCreateBackup(
        context.blobStore,
        context.stateStore,
        context.repositories.backups,
        backup.id,
      );
      return reply.send(ok(ready));
    } catch (error) {
      await context.repositories.backups.markFailed(
        backup.id,
        error instanceof Error ? error.message : "Backup creation failed.",
      );
      return sendError(
        reply,
        500,
        "conflict",
        error instanceof Error ? error.message : "Backup creation failed.",
      );
    }
  });

  app.post<{ Body: { confirm?: boolean }; Params: { id: string } }>(
    "/api/backups/:id/restore",
    async (request, reply) => {
      const actor = await requireApiAuth(context, request, reply);
      if (!actor) {
        return;
      }

      if (!request.body.confirm) {
        return sendError(
          reply,
          400,
          "invalid_backup_transition",
          "Backup restore requires explicit confirmation.",
        );
      }

      const backup = await context.repositories.backups.get(request.params.id);
      if (!backup?.storageKey) {
        return sendError(reply, 404, "not_found", "Backup not found.");
      }

      try {
        return reply.send(
          ok(
            await runRestoreBackup(
              context.blobStore,
              context.stateStore,
              context.repositories.backups,
              backup.id,
              backup.storageKey,
            ),
          ),
        );
      } catch (error) {
        await context.repositories.backups.markFailed(
          backup.id,
          error instanceof Error ? error.message : "Backup restore failed.",
        );
        return sendError(
          reply,
          500,
          "invalid_backup_transition",
          error instanceof Error ? error.message : "Backup restore failed.",
        );
      }
    },
  );
}
