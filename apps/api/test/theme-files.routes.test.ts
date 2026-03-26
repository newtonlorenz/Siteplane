import { describe, expect, it } from "vitest";

import { bearer, bootstrapToken, createApiTestHarness } from "./helpers";

describe("theme file routes", () => {
  it("rejects unsafe paths", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const response = await harness.app.inject({
        headers: bearer(token),
        method: "PUT",
        payload: {
          content: "bad",
          path: "../escape.njk",
        },
        url: "/api/theme-files/file",
      });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({
        error: {
          code: "invalid_path",
        },
        ok: false,
      });
    } finally {
      await harness.cleanup();
    }
  });

  it("accepts static JavaScript theme assets", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const response = await harness.app.inject({
        headers: bearer(token),
        method: "PUT",
        payload: {
          content: 'document.documentElement.dataset.siteplane = "ready";\n',
          path: "assets/scripts/site.js",
        },
        url: "/api/theme-files/file",
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        data: {
          data: {
            content: 'document.documentElement.dataset.siteplane = "ready";\n',
            kind: "asset",
            path: "assets/scripts/site.js",
          },
        },
        ok: true,
      });
    } finally {
      await harness.cleanup();
    }
  });
});
