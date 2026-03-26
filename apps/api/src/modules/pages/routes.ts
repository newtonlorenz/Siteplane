import type { FastifyInstance } from "fastify";

import { ok } from "../../../../../packages/domain/src/contracts/result-envelope";
import type { ApiContext } from "../../context";
import { requireApiAuth } from "../../plugins/auth";
import { sendError } from "../../plugins/error-envelope";

export async function registerPageRoutes(app: FastifyInstance, context: ApiContext) {
  app.get("/api/pages", async (request, reply) => {
    const actor = await requireApiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    return reply.send(ok(await context.repositories.pages.list()));
  });

  app.put<{ Body: Record<string, unknown>; Params: { id: string } }>(
    "/api/pages/:id",
    async (request, reply) => {
      const actor = await requireApiAuth(context, request, reply);
      if (!actor) {
        return;
      }

      try {
        return reply.send(
          ok(
            await context.repositories.pages.upsert({
              bodyHtml: String(request.body.bodyHtml ?? ""),
              id: request.params.id,
              parentId:
                typeof request.body.parentId === "string" ? request.body.parentId : undefined,
              path: String(request.body.path ?? "/"),
              seoDescription:
                typeof request.body.seoDescription === "string"
                  ? request.body.seoDescription
                  : null,
              seoTitle: typeof request.body.seoTitle === "string" ? request.body.seoTitle : null,
              siteId: context.config.bootstrapAdminEmail ? "site_primary" : "site_primary",
              slug: String(request.body.slug ?? request.params.id),
              summary: typeof request.body.summary === "string" ? request.body.summary : null,
              template:
                request.body.template === "blog_index" || request.body.template === "docs_index"
                  ? request.body.template
                  : "page",
              title: String(request.body.title ?? request.params.id),
            }),
          ),
        );
      } catch (error) {
        return sendError(
          reply,
          400,
          "invalid_input",
          error instanceof Error ? error.message : "Invalid page payload.",
        );
      }
    },
  );
}
