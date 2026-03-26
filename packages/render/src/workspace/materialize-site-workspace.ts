import type { SiteSnapshot } from "../../../db/src/state";
import type { BlobStore } from "../../../storage/src/blob-store";
import { exportContentData } from "./export-content-data";

export async function materializeSiteWorkspace(
  blobStore: BlobStore,
  snapshot: SiteSnapshot,
  workspaceKey: string,
): Promise<string> {
  await blobStore.remove(workspaceKey);

  for (const themeFile of snapshot.themeFiles) {
    await blobStore.writeText(
      `${workspaceKey}/theme/${themeFile.data.path}`,
      themeFile.data.content,
    );
  }

  await exportContentData(blobStore, snapshot, workspaceKey);

  return workspaceKey;
}
