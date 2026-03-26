import { describe, expect, it } from "vitest";

import { bearer, bootstrapToken, createApiTestHarness } from "./helpers";

describe("release routes", () => {
  it("publishes the current draft into a live release", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const response = await harness.app.inject({
        headers: bearer(token),
        method: "POST",
        url: "/api/releases/publish",
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        data: {
          kind: "live",
          status: "live",
        },
        ok: true,
      });
    } finally {
      await harness.cleanup();
    }
  });

  it("keeps release history and page read models aligned after rollback", async () => {
    const harness = await createApiTestHarness();

    try {
      const token = await bootstrapToken(harness.app);
      const auth = bearer(token);

      const firstResponse = await harness.app.inject({
        headers: auth,
        method: "POST",
        url: "/api/releases/publish",
      });
      expect(firstResponse.statusCode).toBe(200);
      const firstReleaseId = (firstResponse.json().data.id as string) ?? "";

      const pagesResponse = await harness.app.inject({
        headers: auth,
        method: "GET",
        url: "/api/pages",
      });
      const homePage = (
        pagesResponse.json().data as Array<{
          currentRevisionId: string;
          data: Record<string, unknown>;
          id: string;
          publishedRevisionId: string | null;
        }>
      ).find((page) => page.id === "page_home");

      expect(homePage).toBeTruthy();
      const firstPublishedRevisionId = homePage?.publishedRevisionId;
      expect(firstPublishedRevisionId).toBe(homePage?.currentRevisionId);

      const secondDraftResponse = await harness.app.inject({
        headers: auth,
        method: "PUT",
        payload: {
          ...homePage?.data,
          bodyHtml: "<p>Second live release.</p>",
        },
        url: "/api/pages/page_home",
      });
      expect(secondDraftResponse.statusCode).toBe(200);

      const secondResponse = await harness.app.inject({
        headers: auth,
        method: "POST",
        url: "/api/releases/publish",
      });
      expect(secondResponse.statusCode).toBe(200);
      const secondReleaseId = (secondResponse.json().data.id as string) ?? "";

      const thirdDraftResponse = await harness.app.inject({
        headers: auth,
        method: "PUT",
        payload: {
          ...homePage?.data,
          bodyHtml: "<p>Current draft after rollback.</p>",
        },
        url: "/api/pages/page_home",
      });
      expect(thirdDraftResponse.statusCode).toBe(200);

      const rollbackResponse = await harness.app.inject({
        headers: auth,
        method: "POST",
        url: `/api/releases/${firstReleaseId}/rollback`,
      });
      expect(rollbackResponse.statusCode).toBe(200);

      const siteResponse = await harness.app.inject({
        headers: auth,
        method: "GET",
        url: "/api/site",
      });
      expect(siteResponse.json()).toMatchObject({
        data: {
          liveReleaseId: firstReleaseId,
        },
        ok: true,
      });

      const afterPagesResponse = await harness.app.inject({
        headers: auth,
        method: "GET",
        url: "/api/pages",
      });
      const rolledBackHome = (
        afterPagesResponse.json().data as Array<{
          currentRevisionId: string;
          id: string;
          publishedRevisionId: string | null;
          status: "draft" | "published";
        }>
      ).find((page) => page.id === "page_home");

      expect(rolledBackHome).toMatchObject({
        id: "page_home",
        publishedRevisionId: firstPublishedRevisionId,
        status: "draft",
      });
      expect(rolledBackHome?.currentRevisionId).not.toBe(rolledBackHome?.publishedRevisionId);

      const releasesResponse = await harness.app.inject({
        headers: auth,
        method: "GET",
        url: "/api/releases",
      });
      const releases = releasesResponse.json().data as Array<Record<string, unknown>>;
      const firstRelease = releases.find((release) => release.id === firstReleaseId);
      const secondRelease = releases.find((release) => release.id === secondReleaseId);

      expect(firstRelease).toMatchObject({
        id: firstReleaseId,
        status: "live",
      });
      expect(secondRelease).toMatchObject({
        id: secondReleaseId,
        status: "rolled_back",
      });
      expect(firstRelease).not.toHaveProperty("publishedSnapshot");
      expect(secondRelease).not.toHaveProperty("publishedSnapshot");
    } finally {
      await harness.cleanup();
    }
  });
});
