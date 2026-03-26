import type { SiteSettings } from "../../../domain/src/content/settings/site-settings";
import { type CmsStateStore, appendRevision, toVersionedItemView } from "../state";

export class SiteSettingsRepository {
  constructor(private readonly store: CmsStateStore) {}

  async get() {
    return this.store.read((state) => toVersionedItemView(state.siteSettings));
  }

  async upsert(input: SiteSettings) {
    if (!input.title.trim()) {
      throw new Error("Site title is required.");
    }

    return this.store.write((state) => appendRevision(state.siteSettings, input));
  }
}
