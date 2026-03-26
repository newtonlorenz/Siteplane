import { describe, expect, it } from "vitest";

import { bearer, bootstrapToken, createApiTestHarness, multipartBody } from "./helpers";

describe("asset routes", () => {
  it("stores uploaded asset metadata and blobs", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const upload = multipartBody("logo.txt", "text/plain", "hello asset");
      const response = await harness.app.inject({
        headers: {
          ...bearer(token),
          ...upload.headers,
        },
        method: "POST",
        payload: upload.body,
        url: "/api/assets/upload",
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        data: {
          data: {
            fileName: "logo.txt",
          },
        },
        ok: true,
      });
    } finally {
      await harness.cleanup();
    }
  });
});
