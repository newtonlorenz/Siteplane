import type { FastifyInstance } from "fastify";

import { renderAssetsPage } from "../../../../ops-ui/src/routes/assets";
import { renderBackupsPage } from "../../../../ops-ui/src/routes/backups";
import { renderLoginPage } from "../../../../ops-ui/src/routes/login";
import { renderPreviewsPage } from "../../../../ops-ui/src/routes/previews";
import { renderReleasesPage } from "../../../../ops-ui/src/routes/releases";
import type { ApiContext } from "../../context";
import { requireUiAuth } from "../../plugins/auth";

export async function registerOpsUiRoutes(app: FastifyInstance, context: ApiContext) {
  app.get("/ops", async (request, reply) => reply.redirect("/ops/releases"));

  app.get("/ops/login", async (request, reply) => {
    return reply.type("text/html").send(renderLoginPage());
  });

  app.get("/ops/assets", async (request, reply) => {
    const actor = await requireUiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    const assets = await context.repositories.assets.list();
    return reply.type("text/html").send(
      renderAssetsPage(
        assets.flatMap((asset) => {
          const current =
            asset.revisions.find((revision) => revision.id === asset.currentRevisionId) ??
            asset.revisions.at(-1);

          if (!current) {
            return [];
          }

          return [
            {
              currentRevisionId: asset.currentRevisionId,
              data: current.data,
              id: asset.id,
            },
          ];
        }),
      ),
    );
  });

  app.post("/ops/actions/assets/upload", async (request, reply) => {
    const actor = await requireUiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    const file = await request.file();
    if (file) {
      const buffer = await file.toBuffer();
      const storageKey = `assets/ui-upload/${Date.now()}-${file.filename}`;
      await context.blobStore.writeBuffer(storageKey, buffer);
      await context.repositories.assets.create(
        { buffer, contentType: file.mimetype, fileName: file.filename },
        storageKey,
      );
    }

    return reply.redirect("/ops/assets");
  });

  app.get("/ops/previews", async (request, reply) => {
    const actor = await requireUiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    const previews = (await context.repositories.releases.list()).filter(
      (release) => release.kind === "preview",
    );
    return reply.type("text/html").send(renderPreviewsPage(previews));
  });

  app.post("/ops/actions/previews", async (request, reply) => {
    const actor = await requireUiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    await app.inject({
      method: "POST",
      headers: {
        cookie: request.headers.cookie ?? "",
      },
      url: "/api/previews",
    });
    return reply.redirect("/ops/previews");
  });

  app.get("/ops/releases", async (request, reply) => {
    const actor = await requireUiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    const releases = await context.repositories.releases.list();
    const inspect = await context.repositories.sites.inspect();
    return reply.type("text/html").send(renderReleasesPage(releases, inspect.liveReleaseId));
  });

  app.post("/ops/actions/releases/publish", async (request, reply) => {
    const actor = await requireUiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    await app.inject({
      method: "POST",
      headers: {
        cookie: request.headers.cookie ?? "",
      },
      url: "/api/releases/publish",
    });
    return reply.redirect("/ops/releases");
  });

  app.post<{ Params: { id: string } }>(
    "/ops/actions/releases/:id/rollback",
    async (request, reply) => {
      const actor = await requireUiAuth(context, request, reply);
      if (!actor) {
        return;
      }

      await app.inject({
        method: "POST",
        headers: {
          cookie: request.headers.cookie ?? "",
        },
        url: `/api/releases/${request.params.id}/rollback`,
      });
      return reply.redirect("/ops/releases");
    },
  );

  app.get("/ops/backups", async (request, reply) => {
    const actor = await requireUiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    const backups = await context.repositories.backups.list();
    return reply.type("text/html").send(renderBackupsPage(backups));
  });

  app.post("/ops/actions/backups", async (request, reply) => {
    const actor = await requireUiAuth(context, request, reply);
    if (!actor) {
      return;
    }

    await app.inject({
      method: "POST",
      headers: {
        cookie: request.headers.cookie ?? "",
      },
      url: "/api/backups",
    });
    return reply.redirect("/ops/backups");
  });

  app.post<{ Params: { id: string } }>(
    "/ops/actions/backups/:id/restore",
    async (request, reply) => {
      const actor = await requireUiAuth(context, request, reply);
      if (!actor) {
        return;
      }

      await app.inject({
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: request.headers.cookie ?? "",
        },
        payload: JSON.stringify({ confirm: true }),
        url: `/api/backups/${request.params.id}/restore`,
      });
      return reply.redirect("/ops/backups");
    },
  );
}
