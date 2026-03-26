import type { FastifyInstance } from "fastify";

import { createOpenApiDocument } from "./spec";

export async function registerOpenApiRoutes(app: FastifyInstance) {
  app.get("/api/openapi", async (_request, reply) =>
    reply.type("application/json").send(createOpenApiDocument()),
  );
}
