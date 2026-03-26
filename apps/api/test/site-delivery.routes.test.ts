import { describe, expect, it } from "vitest";

import { bearer, bootstrapToken, createApiTestHarness, multipartBody } from "./helpers";

describe("site delivery routes", () => {
  it("serves preview and live artifacts", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const previewResponse = await harness.app.inject({
        headers: bearer(token),
        method: "POST",
        url: "/api/previews",
      });
      const previewId = previewResponse.json().data.id as string;

      await harness.app.inject({
        headers: bearer(token),
        method: "POST",
        url: "/api/releases/publish",
      });

      const previewHtml = await harness.app.inject({
        method: "GET",
        url: `/preview/${previewId}/`,
      });
      const previewBlogHtml = await harness.app.inject({
        method: "GET",
        url: `/preview/${previewId}/blog`,
      });
      const liveHtml = await harness.app.inject({
        method: "GET",
        url: "/",
      });
      const liveBlogHtml = await harness.app.inject({
        method: "GET",
        url: "/blog",
      });

      expect(previewHtml.statusCode).toBe(200);
      expect(previewHtml.body).toContain("Siteplane");
      expect(previewBlogHtml.statusCode).toBe(200);
      expect(previewBlogHtml.body).toContain("Latest updates from your team.");
      expect(liveHtml.statusCode).toBe(200);
      expect(liveHtml.body).toContain("Welcome to Siteplane.");
      expect(liveBlogHtml.statusCode).toBe(200);
      expect(liveBlogHtml.body).toContain("Latest updates from your team.");
    } finally {
      await harness.cleanup();
    }
  });

  it("rewrites preview HTML URLs to preview-scoped asset and page paths", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const upload = multipartBody("poster.txt", "text/plain", "preview asset");
      const uploadResponse = await harness.app.inject({
        headers: {
          ...bearer(token),
          ...upload.headers,
        },
        method: "POST",
        payload: upload.body,
        url: "/api/assets/upload",
      });
      const publicPath = uploadResponse.json().data.data.publicPath as string;

      await harness.app.inject({
        headers: {
          ...bearer(token),
          "content-type": "application/json",
        },
        method: "PUT",
        payload: {
          bodyHtml: `<p>Preview delivery should stay self-contained.</p><img src="${publicPath}" alt="Poster"><p><a href="/docs/">Read the docs</a></p>`,
          path: "/",
          siteId: "site_primary",
          slug: "home",
          template: "page",
          title: "Preview Ready",
        },
        url: "/api/pages/page_home",
      });

      const previewResponse = await harness.app.inject({
        headers: bearer(token),
        method: "POST",
        url: "/api/previews",
      });
      const previewId = previewResponse.json().data.id as string;

      await harness.app.inject({
        headers: bearer(token),
        method: "POST",
        url: "/api/releases/publish",
      });

      const previewHtml = await harness.app.inject({
        method: "GET",
        url: `/preview/${previewId}/`,
      });
      const previewStyles = await harness.app.inject({
        method: "GET",
        url: `/preview/${previewId}/assets/styles/site.css`,
      });
      const previewAsset = await harness.app.inject({
        method: "GET",
        url: `/preview/${previewId}${publicPath}`,
      });
      const liveHtml = await harness.app.inject({
        method: "GET",
        url: "/",
      });

      expect(previewHtml.statusCode).toBe(200);
      expect(previewHtml.body).toContain(`href="/preview/${previewId}/assets/styles/site.css"`);
      expect(previewHtml.body).toContain(`href="/preview/${previewId}/blog"`);
      expect(previewHtml.body).toContain(`href="/preview/${previewId}/docs/"`);
      expect(previewHtml.body).toContain(`src="/preview/${previewId}${publicPath}"`);
      expect(previewStyles.statusCode).toBe(200);
      expect(previewAsset.statusCode).toBe(200);

      expect(liveHtml.statusCode).toBe(200);
      expect(liveHtml.body).toContain('href="/assets/styles/site.css"');
      expect(liveHtml.body).toContain('href="/blog"');
      expect(liveHtml.body).toContain(`src="${publicPath}"`);
    } finally {
      await harness.cleanup();
    }
  });

  it("serves theme JavaScript assets for both preview and live releases", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const auth = bearer(token);

      const layoutResponse = await harness.app.inject({
        headers: {
          ...auth,
          "content-type": "application/json",
        },
        method: "PUT",
        payload: {
          content:
            '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>{{ meta.title }}</title>\n  <link rel="stylesheet" href="/assets/styles/site.css">\n  <script defer src="/assets/scripts/site.js"></script>\n</head>\n<body>\n  <main>{% block content %}{% endblock %}</main>\n</body>\n</html>\n',
          path: "layouts/base.njk",
        },
        url: "/api/theme-files/file",
      });
      expect(layoutResponse.statusCode).toBe(200);

      const scriptResponse = await harness.app.inject({
        headers: {
          ...auth,
          "content-type": "application/json",
        },
        method: "PUT",
        payload: {
          content: 'document.documentElement.dataset.previewScript = "loaded";\n',
          path: "assets/scripts/site.js",
        },
        url: "/api/theme-files/file",
      });
      expect(scriptResponse.statusCode).toBe(200);

      const previewResponse = await harness.app.inject({
        headers: auth,
        method: "POST",
        url: "/api/previews",
      });
      const previewId = previewResponse.json().data.id as string;

      const publishResponse = await harness.app.inject({
        headers: auth,
        method: "POST",
        url: "/api/releases/publish",
      });
      expect(publishResponse.statusCode).toBe(200);

      const previewHtml = await harness.app.inject({
        method: "GET",
        url: `/preview/${previewId}/`,
      });
      const previewScript = await harness.app.inject({
        method: "GET",
        url: `/preview/${previewId}/assets/scripts/site.js`,
      });
      const liveHtml = await harness.app.inject({
        method: "GET",
        url: "/",
      });
      const liveScript = await harness.app.inject({
        method: "GET",
        url: "/assets/scripts/site.js",
      });

      expect(previewHtml.statusCode).toBe(200);
      expect(previewHtml.body).toContain(`src="/preview/${previewId}/assets/scripts/site.js"`);
      expect(previewScript.statusCode).toBe(200);
      expect(previewScript.headers["content-type"]).toContain("application/javascript");
      expect(previewScript.body).toContain('dataset.previewScript = "loaded"');

      expect(liveHtml.statusCode).toBe(200);
      expect(liveHtml.body).toContain('src="/assets/scripts/site.js"');
      expect(liveScript.statusCode).toBe(200);
      expect(liveScript.headers["content-type"]).toContain("application/javascript");
      expect(liveScript.body).toContain('dataset.previewScript = "loaded"');
    } finally {
      await harness.cleanup();
    }
  });
});
