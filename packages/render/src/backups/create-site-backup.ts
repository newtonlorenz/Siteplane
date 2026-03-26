import type { CmsStateStore } from "../../../db/src/state";
import type { BlobStore } from "../../../storage/src/blob-store";

export async function createSiteBackup(
  blobStore: BlobStore,
  stateStore: CmsStateStore,
  backupId: string,
): Promise<{ storageKey: string }> {
  const snapshot = await stateStore.read((state) => state);
  const storageKey = `backups/${backupId}`;
  await blobStore.remove(storageKey);
  await blobStore.writeJson(`${storageKey}/state.json`, snapshot);

  if (await blobStore.exists("assets")) {
    await blobStore.copyDirectory("assets", `${storageKey}/assets`);
  }
  if (await blobStore.exists("releases")) {
    await blobStore.copyDirectory("releases", `${storageKey}/releases`);
  }

  return { storageKey };
}
