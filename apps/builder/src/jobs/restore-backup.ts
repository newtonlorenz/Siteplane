import type { BackupsRepository } from "../../../../packages/db/src/repositories/backups";
import type { CmsStateStore } from "../../../../packages/db/src/state";
import { restoreSiteBackup } from "../../../../packages/render/src/backups/restore-site-backup";
import type { BlobStore } from "../../../../packages/storage/src/blob-store";

export async function runRestoreBackup(
  blobStore: BlobStore,
  stateStore: CmsStateStore,
  backupsRepository: BackupsRepository,
  backupId: string,
  storageKey: string,
) {
  await backupsRepository.markRestoring(backupId);
  await restoreSiteBackup(blobStore, stateStore, storageKey);
  return backupsRepository.markRestored(backupId, storageKey);
}
