import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { ReleasesRepository } from "../../db/src/repositories/releases";
import { SiteSettingsRepository } from "../../db/src/repositories/site-settings";
import { CmsStateStore } from "../../db/src/state";
import { LocalDiskStore } from "../../storage/src/local-disk-store";

export async function createRenderHarness() {
  const root = await mkdtemp(join(tmpdir(), "siteplane-render-"));
  const blobStore = new LocalDiskStore(root);
  const stateStore = new CmsStateStore(blobStore);

  return {
    blobStore,
    cleanup: () => rm(root, { force: true, recursive: true }),
    releases: new ReleasesRepository(stateStore),
    root,
    siteSettings: new SiteSettingsRepository(stateStore),
    stateStore,
  };
}
