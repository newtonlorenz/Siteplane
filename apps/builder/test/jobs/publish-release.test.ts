import { describe, expect, it } from "vitest";

import { ReleasesRepository } from "../../../../packages/db/src/repositories/releases";
import { SitesRepository } from "../../../../packages/db/src/repositories/sites";
import { CmsStateStore } from "../../../../packages/db/src/state";
import { LocalDiskStore } from "../../../../packages/storage/src/local-disk-store";
import { runPublishRelease } from "../../src/jobs/publish-release";

describe("runPublishRelease", () => {
  it("builds and promotes a live release", async () => {
    const blobStore = new LocalDiskStore("/tmp/siteplane-builder-test");
    await blobStore.remove("");
    const stateStore = new CmsStateStore(blobStore);
    const releases = new ReleasesRepository(stateStore);
    const release = await releases.create("live", "publish");

    await runPublishRelease(blobStore, stateStore, releases, release.id);

    const inspect = await new SitesRepository(stateStore).inspect();
    expect(inspect.liveReleaseId).toBe(release.id);
    expect(await blobStore.exists(`releases/${release.id}/site/index.html`)).toBe(true);
    await blobStore.remove("");
  });
});
