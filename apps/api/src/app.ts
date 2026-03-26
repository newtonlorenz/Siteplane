import cookie from "@fastify/cookie";
import multipart from "@fastify/multipart";
import Fastify from "fastify";

import { ok } from "../../../packages/domain/src/contracts/result-envelope";
import type { ApiConfig } from "./context";
import { createApiContext } from "./context";
import { registerAssetRoutes } from "./modules/assets/routes";
import { registerAuthRoutes } from "./modules/auth/routes";
import { registerBackupRoutes } from "./modules/backups/routes";
import { registerDocRoutes } from "./modules/docs/routes";
import { registerHealthRoutes } from "./modules/health/routes";
import { registerNavigationRoutes } from "./modules/navigation/routes";
import { registerOpenApiRoutes } from "./modules/openapi/routes";
import { registerOpsUiRoutes } from "./modules/ops-ui/routes";
import { registerPageRoutes } from "./modules/pages/routes";
import { registerPostRoutes } from "./modules/posts/routes";
import { registerPreviewRoutes } from "./modules/previews/routes";
import { registerReleaseRoutes } from "./modules/releases/routes";
import { registerSiteDeliveryRoutes } from "./modules/site-delivery/routes";
import { registerSiteSettingsRoutes } from "./modules/site-settings/routes";
import { registerThemeFileRoutes } from "./modules/theme-files/routes";

export async function createApp(overrides: Partial<ApiConfig> = {}) {
  const app = Fastify({
    logger: false,
  });
  const context = createApiContext(overrides);

  await app.register(cookie);
  await app.register(multipart);

  await registerHealthRoutes(app);
  await registerAuthRoutes(app, context);
  await registerPageRoutes(app, context);
  await registerPostRoutes(app, context);
  await registerDocRoutes(app, context);
  await registerNavigationRoutes(app, context);
  await registerSiteSettingsRoutes(app, context);
  await registerThemeFileRoutes(app, context);
  await registerAssetRoutes(app, context);
  await registerPreviewRoutes(app, context);
  await registerReleaseRoutes(app, context);
  await registerBackupRoutes(app, context);
  await registerOpenApiRoutes(app);
  await registerOpsUiRoutes(app, context);

  app.get("/api/site", async (request, reply) => {
    return reply.send(ok(await context.repositories.sites.inspect()));
  });

  await registerSiteDeliveryRoutes(app, context);

  return app;
}
