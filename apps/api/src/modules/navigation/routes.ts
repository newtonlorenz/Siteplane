import type { FastifyInstance } from "fastify";

import type { NavigationItem } from "../../../../../packages/domain/src/content/navigation/navigation-tree";
import { ok } from "../../../../../packages/domain/src/contracts/result-envelope";
import type { ApiContext } from "../../context";
import { requireApiAuth } from "../../plugins/auth";
import { sendError } from "../../plugins/error-envelope";

export async function registerNavigationRoutes(app: FastifyInstance, context: ApiContext) {
  app.get("/api/navigation", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    return reply.send(ok(await context.repositories.navigation.get()));
  });

  app.put<{ Body: { items?: NavigationItem[] } }>("/api/navigation", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    try {
      return reply.send(ok(await context.repositories.navigation.apply(request.body.items ?? [])));
    } catch (error) {
      return sendError(
        reply,
        400,
        "invalid_input",
        error instanceof Error ? error.message : "Invalid navigation payload.",
      );
    }
  });
}
