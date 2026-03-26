import { randomUUID } from "node:crypto";

import {
  type CmsStateStore,
  createAssetRevisionData,
  toVersionedItemView,
  updateVersionedRecord,
} from "../state";

export interface AssetUploadInput {
  buffer: Buffer;
  contentType: string;
  fileName: string;
}

export class AssetsRepository {
  constructor(private readonly store: CmsStateStore) {}

  async list() {
    return this.store.read((state) => Object.values(state.assets).map(toVersionedItemView));
  }

  async create(input: AssetUploadInput, storageKey: string) {
    const id = randomUUID();

    return this.store.write((state) =>
      updateVersionedRecord(state.assets, state.site.id, id, {
        ...createAssetRevisionData({
          contentType: input.contentType,
          fileName: input.fileName,
          id,
          size: input.buffer.byteLength,
          storageKey,
        }),
      }),
    );
  }
}
