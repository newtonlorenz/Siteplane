import { describe, expect, it } from "vitest";

import { bearer, bootstrapToken, createApiTestHarness } from "./helpers";

describe("backup routes", () => {
  it("creates and restores backups with explicit confirmation", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const createResponse = await harness.app.inject({
        headers: bearer(token),
        method: "POST",
        url: "/api/backups",
      });
      const backupId = createResponse.json().data.id as string;
      const storageKey = createResponse.json().data.storageKey as string;

      const restoreResponse = await harness.app.inject({
        headers: {
          ...bearer(token),
          "content-type": "application/json",
        },
        method: "POST",
        payload: {
          confirm: true,
        },
        url: `/api/backups/${backupId}/restore`,
      });

      expect(createResponse.statusCode).toBe(200);
      expect(restoreResponse.statusCode).toBe(200);
      expect(restoreResponse.json()).toMatchObject({
        data: {
          id: backupId,
          status: "restored",
          storageKey,
        },
        ok: true,
      });
    } finally {
      await harness.cleanup();
    }
  });
});
