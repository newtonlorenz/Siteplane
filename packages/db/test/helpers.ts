import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { LocalDiskStore } from "../../../packages/storage/src/local-disk-store";
import { CmsStateStore } from "../src/state";

export async function createDbHarness() {
  const root = await mkdtemp(join(tmpdir(), "siteplane-db-"));
  const blobStore = new LocalDiskStore(root);
  const stateStore = new CmsStateStore(blobStore);

  return {
    blobStore,
    cleanup: () => rm(root, { force: true, recursive: true }),
    root,
    stateStore,
  };
}
