import type { BackupsRepository } from "../../../../packages/db/src/repositories/backups";
import type { CmsStateStore } from "../../../../packages/db/src/state";
import { createSiteBackup } from "../../../../packages/render/src/backups/create-site-backup";
import type { BlobStore } from "../../../../packages/storage/src/blob-store";

export async function runCreateBackup(
  blobStore: BlobStore,
  stateStore: CmsStateStore,
  backupsRepository: BackupsRepository,
  backupId: string,
) {
  const backup = await createSiteBackup(blobStore, stateStore, backupId);
  return backupsRepository.markReady(backupId, backup.storageKey);
}
