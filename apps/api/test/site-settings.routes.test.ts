import { describe, expect, it } from "vitest";

import { bearer, bootstrapToken, createApiTestHarness } from "./helpers";

describe("site settings routes", () => {
  it("writes and reads the fixed public site-settings schema", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const writeResponse = await harness.app.inject({
        headers: bearer(token),
        method: "PUT",
        payload: {
          canonicalUrl: "https://nocturne-frame.test",
          tagline: "Stories staged like cinema.",
          title: "Nocturne Frame",
        },
        url: "/api/site-settings",
      });

      expect(writeResponse.statusCode).toBe(200);
      expect(writeResponse.json()).toMatchObject({
        data: {
          data: {
            canonicalUrl: "https://nocturne-frame.test",
            siteId: "site_primary",
            tagline: "Stories staged like cinema.",
            title: "Nocturne Frame",
          },
        },
        ok: true,
      });

      const readResponse = await harness.app.inject({
        headers: bearer(token),
        method: "GET",
        url: "/api/site-settings",
      });

      expect(readResponse.statusCode).toBe(200);
      expect(readResponse.json()).toMatchObject({
        data: {
          data: {
            canonicalUrl: "https://nocturne-frame.test",
            siteId: "site_primary",
            tagline: "Stories staged like cinema.",
            title: "Nocturne Frame",
          },
        },
        ok: true,
      });
    } finally {
      await harness.cleanup();
    }
  });

  it("rejects unknown site-settings fields", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const response = await harness.app.inject({
        headers: bearer(token),
        method: "PUT",
        payload: {
          contactEmail: "studio@nocturne-frame.test",
          title: "Nocturne Frame",
        },
        url: "/api/site-settings",
      });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({
        error: {
          code: "invalid_input",
          message: "Invalid site settings: Unknown site setting 'contactEmail'.",
        },
        ok: false,
      });
    } finally {
      await harness.cleanup();
    }
  });
});
