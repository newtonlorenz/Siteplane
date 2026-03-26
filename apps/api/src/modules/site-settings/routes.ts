import type { FastifyInstance } from "fastify";

import { parseSiteSettingsWriteInput } from "../../../../../packages/domain/src/content/settings/site-settings";
import { ok } from "../../../../../packages/domain/src/contracts/result-envelope";
import type { ApiContext } from "../../context";
import { requireApiAuth } from "../../plugins/auth";
import { sendError } from "../../plugins/error-envelope";

export async function registerSiteSettingsRoutes(app: FastifyInstance, context: ApiContext) {
  app.get("/api/site-settings", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    return reply.send(ok(await context.repositories.siteSettings.get()));
  });

  app.put<{ Body: Record<string, unknown> }>("/api/site-settings", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    try {
      return reply.send(
        ok(
          await context.repositories.siteSettings.upsert(
            parseSiteSettingsWriteInput(request.body, "site_primary"),
          ),
        ),
      );
    } catch (error) {
      return sendError(
        reply,
        400,
        "invalid_input",
        error instanceof Error ? error.message : "Invalid site settings payload.",
      );
    }
  });
}
