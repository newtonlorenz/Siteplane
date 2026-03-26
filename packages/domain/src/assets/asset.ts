import type { ContentStatus } from "../content/content-status";

export interface Asset {
  contentType: string;
  fileName: string;
  id: string;
  siteId: string;
  status: ContentStatus;
  storageKey: string;
}

export function createAssetDraft(input: Omit<Asset, "status">): Asset {
  return {
    ...input,
    status: "draft",
  };
}
