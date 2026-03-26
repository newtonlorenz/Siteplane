import type { CmsStateStore } from "../../../db/src/state";
import type { BlobStore } from "../../../storage/src/blob-store";
import { buildSite } from "../eleventy/build-site";
import { materializeSiteWorkspace } from "../workspace/materialize-site-workspace";

export async function buildPreviewRelease(
  blobStore: BlobStore,
  stateStore: CmsStateStore,
  releaseId: string,
): Promise<{ artifactKey: string; previewUrl: string }> {
  const snapshot = await stateStore.exportSnapshot();
  const workspaceKey = await materializeSiteWorkspace(
    blobStore,
    snapshot,
    `workspaces/previews/${releaseId}`,
  );
  const artifactKey = `releases/${releaseId}/site`;
  await buildSite(blobStore, snapshot, workspaceKey, artifactKey);

  return {
    artifactKey,
    previewUrl: `/preview/${releaseId}/`,
  };
}
