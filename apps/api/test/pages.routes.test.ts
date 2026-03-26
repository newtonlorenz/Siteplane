import { describe, expect, it } from "vitest";

import { bearer, bootstrapToken, createApiTestHarness } from "./helpers";

describe("pages routes", () => {
  it("upserts pages over the API", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const response = await harness.app.inject({
        headers: bearer(token),
        method: "PUT",
        payload: {
          bodyHtml: "<p>Updated home page.</p>",
          path: "/",
          slug: "home",
          title: "Home",
        },
        url: "/api/pages/page_home",
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        data: {
          data: {
            title: "Home",
          },
        },
        ok: true,
      });
    } finally {
      await harness.cleanup();
    }
  });
});
