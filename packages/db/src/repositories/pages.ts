import { createPageDraft, validatePageInput } from "../../../domain/src/content/pages/page";
import {
  type CmsStateStore,
  type PageRecordData,
  toVersionedItemView,
  updateVersionedRecord,
} from "../state";

export class PagesRepository {
  constructor(private readonly store: CmsStateStore) {}

  async get(id: string) {
    return this.store.read((state) => {
      const page = state.pages[id];
      return page ? toVersionedItemView(page) : null;
    });
  }

  async list() {
    return this.store.read((state) => Object.values(state.pages).map(toVersionedItemView));
  }

  async upsert(input: PageRecordData) {
    const issues = validatePageInput(input);
    if (issues.length > 0) {
      throw new Error(issues[0]?.message ?? "Invalid page.");
    }

    createPageDraft({
      ...input,
      siteId: input.siteId ?? "site_primary",
    });

    return this.store.write((state) =>
      updateVersionedRecord(state.pages, state.site.id, input.id, input),
    );
  }
}
