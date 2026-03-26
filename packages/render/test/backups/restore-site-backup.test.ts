import { describe, expect, it } from "vitest";

import { createSiteBackup } from "../../src/backups/create-site-backup";
import { restoreSiteBackup } from "../../src/backups/restore-site-backup";
import { createRenderHarness } from "../helpers";

describe("restoreSiteBackup", () => {
  it("restores state and clears stale artifact directories", async () => {
    const harness = await createRenderHarness();

    try {
      await createSiteBackup(harness.blobStore, harness.stateStore, "backup_1");
      await harness.siteSettings.upsert({
        canonicalUrl: null,
        siteId: "site_primary",
        tagline: "Changed",
        title: "Changed",
      });
      await harness.blobStore.writeText("assets/stale.txt", "stale");

      await restoreSiteBackup(harness.blobStore, harness.stateStore, "backups/backup_1");

      expect(await harness.blobStore.exists("assets/stale.txt")).toBe(false);
      const siteSettings = await harness.siteSettings.get();
      expect(siteSettings.revisions[siteSettings.revisions.length - 1]?.data.title).toBe(
        "Siteplane",
      );
    } finally {
      await harness.cleanup();
    }
  });
});
