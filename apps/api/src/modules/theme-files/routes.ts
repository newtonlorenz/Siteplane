import type { FastifyInstance } from "fastify";

import { ok } from "../../../../../packages/domain/src/contracts/result-envelope";
import type { ApiContext } from "../../context";
import { requireApiAuth } from "../../plugins/auth";
import { sendError } from "../../plugins/error-envelope";

export async function registerThemeFileRoutes(app: FastifyInstance, context: ApiContext) {
  app.get("/api/theme-files", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    return reply.send(ok(await context.repositories.themeFiles.list()));
  });

  app.get<{ Querystring: { path?: string } }>("/api/theme-files/file", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    if (!request.query.path) {
      return sendError(reply, 400, "invalid_input", "Theme file path is required.");
    }

    const themeFile = await context.repositories.themeFiles.get(request.query.path);
    if (!themeFile) {
      return sendError(reply, 404, "not_found", "Theme file not found.");
    }

    return reply.send(ok(themeFile));
  });

  app.put<{ Body: { content?: string; path?: string } }>(
    "/api/theme-files/file",
    async (request, reply) => {
      const actor = await requireApiAuth(context, request, reply);
      if (!actor) {
        return;
      }

      if (!request.body.path) {
        return sendError(reply, 400, "invalid_input", "Theme file path is required.");
      }

      try {
        return reply.send(
          ok(
            await context.repositories.themeFiles.put(
              request.body.path,
              request.body.content ?? "",
            ),
          ),
        );
      } catch (error) {
        return sendError(
          reply,
          400,
          "invalid_path",
          error instanceof Error ? error.message : "Invalid theme file.",
        );
      }
    },
  );
}
