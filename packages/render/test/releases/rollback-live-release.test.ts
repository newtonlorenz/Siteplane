import { describe, expect, it } from "vitest";

import { PagesRepository } from "../../../db/src/repositories/pages";
import { SitesRepository } from "../../../db/src/repositories/sites";
import { rollbackLiveRelease } from "../../src/releases/rollback-live-release";
import { createRenderHarness } from "../helpers";

function requireValue<T>(value: T | null | undefined, message: string): T {
  if (value === null || value === undefined) {
    throw new Error(message);
  }

  return value;
}

describe("rollbackLiveRelease", () => {
  it("repoints the live release and restores published pointers from the target release snapshot", async () => {
    const harness = await createRenderHarness();

    try {
      const pages = new PagesRepository(harness.stateStore);

      const first = await harness.releases.create("live", "publish");
      await harness.releases.markReady(first.id, "releases/first/site", null);
      await harness.releases.publish(first.id);

      const firstPublishedRevisionId = await harness.stateStore.read(
        (state) => state.pages.page_home?.publishedRevisionId,
      );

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
        bodyHtml: "<p>Second live artifact.</p>",
      });

      const second = await harness.releases.create("live", "publish");
      await harness.releases.markReady(second.id, "releases/second/site", null);
      await harness.releases.publish(second.id);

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
        bodyHtml: "<p>Draft after the second release.</p>",
      });

      const draftRevisionId = await harness.stateStore.read(
        (state) => state.pages.page_home?.currentRevisionId,
      );

      await rollbackLiveRelease(harness.releases, first.id);

      const inspect = await new SitesRepository(harness.stateStore).inspect();
      expect(inspect.liveReleaseId).toBe(first.id);

      const page = requireValue(
        await harness.stateStore.read((state) => state.pages.page_home),
        "Expected home page after rollback.",
      );
      expect(page.currentRevisionId).toBe(draftRevisionId);
      expect(page.publishedRevisionId).toBe(firstPublishedRevisionId);
      expect(page.currentRevisionId).not.toBe(page.publishedRevisionId);
    } finally {
      await harness.cleanup();
    }
  });
});
