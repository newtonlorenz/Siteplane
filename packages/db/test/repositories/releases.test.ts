import { describe, expect, it } from "vitest";

import { PagesRepository } from "../../src/repositories/pages";
import { ReleasesRepository } from "../../src/repositories/releases";
import { SitesRepository } from "../../src/repositories/sites";
import { createDbHarness } from "../helpers";

function requireValue<T>(value: T | null | undefined, message: string): T {
  if (value === null || value === undefined) {
    throw new Error(message);
  }

  return value;
}

describe("ReleasesRepository", () => {
  it("restores published revision pointers from the target release while preserving draft revisions", async () => {
    const harness = await createDbHarness();

    try {
      const pages = new PagesRepository(harness.stateStore);
      const releases = new ReleasesRepository(harness.stateStore);
      const sites = new SitesRepository(harness.stateStore);

      const first = await releases.create("live", "publish");
      await releases.markReady(first.id, "releases/first/site", null);
      await releases.publish(first.id);

      const firstPublishedRevisionId = await harness.stateStore.read(
        (state) => state.pages.page_home?.publishedRevisionId,
      );

      expect(firstPublishedRevisionId).toBeTruthy();

      const firstHome = requireValue(
        await harness.stateStore.read((state) => state.pages.page_home),
        "Expected seeded home page.",
      );
      const firstHomeRevision = firstHome.revisions.find(
        (entry) => entry.id === firstHome.currentRevisionId,
      );
      const currentFirstHomeRevision = requireValue(
        firstHomeRevision,
        "Expected current home page revision.",
      );

      await pages.upsert({
        ...currentFirstHomeRevision.data,
        bodyHtml: "<p>Second release copy.</p>",
      });

      const second = await releases.create("live", "publish");
      await releases.markReady(second.id, "releases/second/site", null);
      await releases.publish(second.id);

      const secondHome = requireValue(
        await harness.stateStore.read((state) => state.pages.page_home),
        "Expected seeded home page after second publish.",
      );
      const secondHomeRevision = secondHome.revisions.find(
        (entry) => entry.id === secondHome.currentRevisionId,
      );
      const currentSecondHomeRevision = requireValue(
        secondHomeRevision,
        "Expected current home page revision after second publish.",
      );

      await pages.upsert({
        ...currentSecondHomeRevision.data,
        bodyHtml: "<p>Current draft copy.</p>",
      });

      const draftRevisionId = await harness.stateStore.read(
        (state) => state.pages.page_home?.currentRevisionId,
      );

      await releases.rollback(first.id);

      const inspect = await sites.inspect();
      expect(inspect.liveReleaseId).toBe(first.id);

      const state = await harness.stateStore.read((current) => current);
      const homePage = requireValue(state.pages.page_home, "Expected home page after rollback.");
      expect(homePage.currentRevisionId).toBe(draftRevisionId);
      expect(homePage.publishedRevisionId).toBe(firstPublishedRevisionId);
      expect(homePage.currentRevisionId).not.toBe(homePage.publishedRevisionId);
      expect(state.releases[first.id]?.status).toBe("live");
      expect(state.releases[second.id]?.status).toBe("rolled_back");
      expect(state.releases[first.id]?.publishedSnapshot?.pages.page_home).toBe(
        firstPublishedRevisionId,
      );
      expect(state.releases[second.id]?.publishedSnapshot?.pages.page_home).not.toBe(
        firstPublishedRevisionId,
      );
    } finally {
      await harness.cleanup();
    }
  });

  it("keeps legacy releases without stored snapshots rollbackable", async () => {
    const harness = await createDbHarness();

    try {
      const releases = new ReleasesRepository(harness.stateStore);
      const sites = new SitesRepository(harness.stateStore);

      const first = await releases.create("live", "publish");
      await releases.markReady(first.id, "releases/first/site", null);
      await releases.publish(first.id);

      const second = await releases.create("live", "publish");
      await releases.markReady(second.id, "releases/second/site", null);
      await releases.publish(second.id);

      await harness.stateStore.write((state) => {
        const firstRelease = state.releases[first.id];
        const secondRelease = state.releases[second.id];

        if (firstRelease) {
          firstRelease.publishedSnapshot = undefined;
        }
        if (secondRelease) {
          secondRelease.publishedSnapshot = undefined;
        }
      });

      await releases.rollback(first.id);

      const inspect = await sites.inspect();
      expect(inspect.liveReleaseId).toBe(first.id);
    } finally {
      await harness.cleanup();
    }
  });
});
