import {
  detectThemeFileKind,
  validateThemeFilePath,
} from "../../../domain/src/theme/theme-file-rules";
import {
  type CmsStateStore,
  type ThemeFileRecordData,
  restoreVersionedRecord,
  toVersionedItemView,
  updateVersionedRecord,
} from "../state";

export class ThemeFilesRepository {
  constructor(private readonly store: CmsStateStore) {}

  async get(path: string) {
    return this.store.read((state) => {
      const file = state.themeFiles[path];
      return file ? toVersionedItemView(file) : null;
    });
  }

  async list() {
    return this.store.read((state) => Object.values(state.themeFiles).map(toVersionedItemView));
  }

  async put(path: string, content: string) {
    const issues = validateThemeFilePath(path);
    if (issues.length > 0) {
      throw new Error(issues[0]?.message ?? "Invalid theme file.");
    }

    const kind = detectThemeFileKind(path);
    if (!kind) {
      throw new Error("Unsupported theme file kind.");
    }

    return this.store.write((state) =>
      updateVersionedRecord<ThemeFileRecordData>(state.themeFiles, state.site.id, path, {
        content,
        kind,
        path,
      }),
    );
  }

  async restore(path: string, revisionId: string) {
    return this.store.write((state) => restoreVersionedRecord(state.themeFiles, path, revisionId));
  }
}
