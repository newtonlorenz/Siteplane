import { describe, expect, it } from "vitest";

import { createApiTestHarness } from "./helpers";

describe("openapi route", () => {
  it("serves an OpenAPI 3.1 document for the JSON API", async () => {
    const harness = await createApiTestHarness();

    try {
      const response = await harness.app.inject({
        method: "GET",
        url: "/api/openapi",
      });

      expect(response.statusCode).toBe(200);
      expect(response.headers["content-type"]).toContain("application/json");
      expect(response.json()).toMatchObject({
        components: {
          securitySchemes: {
            BearerToken: {
              scheme: "bearer",
              type: "http",
            },
            SessionCookie: {
              name: "agent_cms_session",
              type: "apiKey",
            },
          },
        },
        info: {
          title: "Siteplane API",
          version: "0.1.0",
        },
        openapi: "3.1.0",
        paths: {
          "/api/assets/upload": {
            post: {},
          },
          "/api/auth/bootstrap": {
            post: {},
          },
          "/api/releases/{id}/rollback": {
            post: {},
          },
          "/api/site": {
            get: {},
          },
          "/api/theme-files/file": {
            get: {},
            put: {},
          },
        },
      });
    } finally {
      await harness.cleanup();
    }
  });
});
