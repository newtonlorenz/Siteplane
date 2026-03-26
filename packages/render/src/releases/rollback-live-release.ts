import type { ReleasesRepository } from "../../../db/src/repositories/releases";

export async function rollbackLiveRelease(
  releasesRepository: ReleasesRepository,
  releaseId: string,
) {
  return releasesRepository.rollback(releaseId);
}
