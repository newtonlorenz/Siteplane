import { type CmsStateStore, createBackupRecord, listSorted, touchBackup } from "../state";

export class BackupsRepository {
  constructor(private readonly store: CmsStateStore) {}

  async create() {
    return this.store.write((state) => {
      const backup = createBackupRecord(state.site.id);
      state.backups[backup.id] = backup;
      return backup;
    });
  }

  async get(id: string) {
    return this.store.read((state) => state.backups[id] ?? null);
  }

  async list() {
    return this.store.read((state) => listSorted(Object.values(state.backups)).reverse());
  }

  async markFailed(id: string, message: string) {
    return this.store.write((state) => {
      const backup = state.backups[id];
      if (!backup) {
        throw new Error(`Backup '${id}' does not exist.`);
      }
      return touchBackup(backup, { errorMessage: message, status: "failed" });
    });
  }

  async markReady(id: string, storageKey: string) {
    return this.store.write((state) => {
      const backup = state.backups[id];
      if (!backup) {
        throw new Error(`Backup '${id}' does not exist.`);
      }
      return touchBackup(backup, { status: "ready", storageKey });
    });
  }

  async markRestoring(id: string) {
    return this.store.write((state) => {
      const backup = state.backups[id];
      if (!backup) {
        throw new Error(`Backup '${id}' does not exist.`);
      }
      return touchBackup(backup, { status: "restoring" });
    });
  }

  async markRestored(id: string, storageKey: string) {
    return this.store.write((state) => {
      const backup = state.backups[id];
      if (!backup) {
        throw new Error(`Backup '${id}' does not exist.`);
      }
      return touchBackup(backup, { status: "restored", storageKey });
    });
  }
}
