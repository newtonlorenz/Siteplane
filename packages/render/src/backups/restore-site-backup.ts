import type { CmsState, CmsStateStore } from "../../../db/src/state";
import type { BlobStore } from "../../../storage/src/blob-store";

export async function restoreSiteBackup(
  blobStore: BlobStore,
  stateStore: CmsStateStore,
  storageKey: string,
): Promise<void> {
  const snapshot = await blobStore.readJson<CmsState>(`${storageKey}/state.json`);
  await stateStore.replaceState(snapshot);

  await blobStore.remove("assets");
  await blobStore.remove("releases");

  if (await blobStore.exists(`${storageKey}/assets`)) {
    await blobStore.copyDirectory(`${storageKey}/assets`, "assets");
  }
  if (await blobStore.exists(`${storageKey}/releases`)) {
    await blobStore.copyDirectory(`${storageKey}/releases`, "releases");
  }
}
