import type { CmsStateStore, PostRecordData } from "../state";
import { toVersionedItemView, updateVersionedRecord } from "../state";

export class PostsRepository {
  constructor(private readonly store: CmsStateStore) {}

  async list() {
    return this.store.read((state) => Object.values(state.posts).map(toVersionedItemView));
  }

  async upsert(input: PostRecordData) {
    if (!input.slug.trim() || !input.title.trim()) {
      throw new Error("Post slug and title are required.");
    }

    return this.store.write((state) =>
      updateVersionedRecord(state.posts, state.site.id, input.id, input),
    );
  }
}
