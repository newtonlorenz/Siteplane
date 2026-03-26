import type { ReleasesRepository } from "../../../../packages/db/src/repositories/releases";
import type { CmsStateStore } from "../../../../packages/db/src/state";
import { buildPublishedRelease } from "../../../../packages/render/src/releases/build-published-release";
import { promoteRelease } from "../../../../packages/render/src/releases/promote-release";
import type { BlobStore } from "../../../../packages/storage/src/blob-store";

export async function runPublishRelease(
  blobStore: BlobStore,
  stateStore: CmsStateStore,
  releasesRepository: ReleasesRepository,
  releaseId: string,
) {
  const built = await buildPublishedRelease(blobStore, stateStore, releaseId);
  await releasesRepository.markReady(releaseId, built.artifactKey, null);
  return promoteRelease(releasesRepository, releaseId);
}
