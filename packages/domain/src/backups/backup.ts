export const backupStatuses = ["pending", "ready", "failed", "restoring", "restored"] as const;

export type BackupStatus = (typeof backupStatuses)[number];

const backupTransitions: Record<BackupStatus, BackupStatus[]> = {
  failed: [],
  pending: ["failed", "ready"],
  ready: ["restoring"],
  restored: [],
  restoring: ["failed", "restored"],
};

export function canTransitionBackupStatus(from: BackupStatus, to: BackupStatus): boolean {
  return backupTransitions[from].includes(to);
}
