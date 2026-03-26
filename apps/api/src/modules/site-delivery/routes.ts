import type { FastifyInstance, FastifyReply } from "fastify";

import type { ApiContext } from "../../context";

function contentTypeFor(path: string): string {
  if (path.endsWith(".css")) return "text/css; charset=utf-8";
  if (path.endsWith(".js")) return "application/javascript; charset=utf-8";
  if (path.endsWith(".json")) return "application/json; charset=utf-8";
  if (path.endsWith(".svg")) return "image/svg+xml";
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
  if (path.endsWith(".webp")) return "image/webp";
  return "text/html; charset=utf-8";
}

function normalizeArtifactRequestPath(requestPath: string): string {
  const trimmedPath = requestPath.replace(/^\/+/, "").replace(/\/+$/, "");
  return trimmedPath === "" ? "index.html" : trimmedPath;
}

function isDirectoryReadError(error: unknown): error is NodeJS.ErrnoException {
  return typeof error === "object" && error !== null && "code" in error && error.code === "EISDIR";
}

function toPreviewScopedPath(path: string, previewBasePath: string): string {
  return path === "/" ? `${previewBasePath}/` : `${previewBasePath}${path}`;
}

function rewritePreviewSrcset(srcset: string, previewBasePath: string): string {
  return srcset
    .split(",")
    .map((candidate) => {
      const trimmed = candidate.trim();
      if (trimmed.length === 0) {
        return candidate;
      }

      const [rawPath, descriptor] = trimmed.split(/\s+/, 2);
      if (!rawPath || !rawPath.startsWith("/") || rawPath.startsWith("//")) {
        return candidate;
      }

      const rewritten = `${toPreviewScopedPath(rawPath, previewBasePath)}${descriptor ? ` ${descriptor}` : ""}`;
      return candidate.replace(trimmed, rewritten);
    })
    .join(",");
}

function rewritePreviewHtml(html: string, previewBasePath: string): string {
  return html
    .replace(
      /\b(href|src|action|poster)=("|')\/(?!\/)([^"']*)\2/gi,
      (_match, attribute: string, quote: string, path: string) =>
        `${attribute}=${quote}${toPreviewScopedPath(`/${path}`, previewBasePath)}${quote}`,
    )
    .replace(/\bsrcset=("|')([^"']*)\1/gi, (_match, quote: string, srcset: string) => {
      return `srcset=${quote}${rewritePreviewSrcset(srcset, previewBasePath)}${quote}`;
    });
}

async function serveArtifactPath(
  context: ApiContext,
  reply: FastifyReply,
  artifactKey: string,
  requestPath: string,
  previewBasePath?: string,
) {
  const normalizedPath = normalizeArtifactRequestPath(requestPath);
  const candidates =
    normalizedPath === "index.html"
      ? [`${artifactKey}/${normalizedPath}`]
      : [`${artifactKey}/${normalizedPath}`, `${artifactKey}/${normalizedPath}/index.html`];

  for (const candidate of candidates) {
    if (await context.blobStore.exists(candidate)) {
      try {
        const buffer = await context.blobStore.readBuffer(candidate);
        if (previewBasePath && candidate.endsWith(".html")) {
          return reply
            .type(contentTypeFor(candidate))
            .send(rewritePreviewHtml(buffer.toString("utf8"), previewBasePath));
        }
        return reply.type(contentTypeFor(candidate)).send(buffer);
      } catch (error) {
        if (isDirectoryReadError(error)) {
          continue;
        }
        throw error;
      }
    }
  }

  return reply.status(404).send("Not found");
}

export async function registerSiteDeliveryRoutes(app: FastifyInstance, context: ApiContext) {
  app.get<{ Params: { releaseId: string; "*": string } }>(
    "/preview/:releaseId/*",
    async (request, reply) => {
      const release = await context.repositories.releases.get(request.params.releaseId);
      if (!release?.artifactKey) {
        return reply.status(404).send("Preview not found");
      }
      return serveArtifactPath(
        context,
        reply,
        release.artifactKey,
        request.params["*"] ?? "",
        `/preview/${release.id}`,
      );
    },
  );

  app.get<{ Params: { releaseId: string } }>("/preview/:releaseId", async (request, reply) => {
    const release = await context.repositories.releases.get(request.params.releaseId);
    if (!release?.artifactKey) {
      return reply.status(404).send("Preview not found");
    }
    return serveArtifactPath(context, reply, release.artifactKey, "", `/preview/${release.id}`);
  });

  app.get<{ Params: { "*": string } }>("/*", async (request, reply) => {
    const path = request.params["*"] ?? "";
    if (path.startsWith("api/") || path.startsWith("ops/") || path.startsWith("preview/")) {
      return reply.callNotFound();
    }

    const inspect = await context.repositories.sites.inspect();
    if (!inspect.liveReleaseId) {
      return reply
        .type("text/html; charset=utf-8")
        .send(
          "<h1>No live site published yet.</h1><p>Create a preview or publish a release first.</p>",
        );
    }

    const release = await context.repositories.releases.get(inspect.liveReleaseId);
    if (!release?.artifactKey) {
      return reply.status(404).send("Live release not found");
    }

    return serveArtifactPath(context, reply, release.artifactKey, path);
  });
}
