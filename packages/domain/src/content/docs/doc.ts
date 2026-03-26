import type { ContentStatus } from "../content-status";

export interface DocPage {
  id: string;
  siteId: string;
  slug: string;
  status: ContentStatus;
  title: string;
}

export function createDocDraft(input: Omit<DocPage, "status">): DocPage {
  return {
    ...input,
    status: "draft",
  };
}
