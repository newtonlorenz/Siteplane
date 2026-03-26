import type { CmsStateStore, DocRecordData } from "../state";
import { toVersionedItemView, updateVersionedRecord } from "../state";

export class DocsRepository {
  constructor(private readonly store: CmsStateStore) {}

  async list() {
    return this.store.read((state) => Object.values(state.docs).map(toVersionedItemView));
  }

  async upsert(input: DocRecordData) {
    if (!input.slug.trim() || !input.title.trim()) {
      throw new Error("Doc slug and title are required.");
    }

    return this.store.write((state) =>
      updateVersionedRecord(state.docs, state.site.id, input.id, input),
    );
  }
}
