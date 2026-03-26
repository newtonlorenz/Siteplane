import type { ReleasesRepository } from "../../../db/src/repositories/releases";

export async function promoteRelease(releasesRepository: ReleasesRepository, releaseId: string) {
  return releasesRepository.publish(releaseId);
}
