import type { CmsStateStore } from "../../../../packages/db/src/state";
import { buildPreviewRelease } from "../../../../packages/render/src/releases/build-preview-release";
import type { BlobStore } from "../../../../packages/storage/src/blob-store";

export async function runPreviewBuild(
  blobStore: BlobStore,
  stateStore: CmsStateStore,
  releaseId: string,
) {
  return buildPreviewRelease(blobStore, stateStore, releaseId);
}
