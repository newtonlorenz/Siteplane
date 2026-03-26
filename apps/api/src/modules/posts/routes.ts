import type { FastifyInstance } from "fastify";

import { ok } from "../../../../../packages/domain/src/contracts/result-envelope";
import type { ApiContext } from "../../context";
import { requireApiAuth } from "../../plugins/auth";
import { sendError } from "../../plugins/error-envelope";

export async function registerPostRoutes(app: FastifyInstance, context: ApiContext) {
  app.get("/api/posts", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    return reply.send(ok(await context.repositories.posts.list()));
  });

  app.put<{ Body: Record<string, unknown>; Params: { id: string } }>(
    "/api/posts/:id",
    async (request, reply) => {
      const actor = await requireApiAuth(context, request, reply);
      if (!actor) {
        return;
      }

      try {
        return reply.send(
          ok(
            await context.repositories.posts.upsert({
              bodyHtml: String(request.body.bodyHtml ?? ""),
              id: request.params.id,
              publishedAt:
                typeof request.body.publishedAt === "string" ? request.body.publishedAt : null,
              seoDescription:
                typeof request.body.seoDescription === "string"
                  ? request.body.seoDescription
                  : null,
              seoTitle: typeof request.body.seoTitle === "string" ? request.body.seoTitle : null,
              siteId: "site_primary",
              slug: String(request.body.slug ?? request.params.id),
              summary: typeof request.body.summary === "string" ? request.body.summary : null,
              title: String(request.body.title ?? request.params.id),
            }),
          ),
        );
      } catch (error) {
        return sendError(
          reply,
          400,
          "invalid_input",
          error instanceof Error ? error.message : "Invalid post payload.",
        );
      }
    },
  );
}
