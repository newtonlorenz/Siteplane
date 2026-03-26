import type { ContentStatus } from "../content-status";

export interface Post {
  id: string;
  publishedAt?: string | null;
  siteId: string;
  slug: string;
  status: ContentStatus;
  title: string;
}

export function createPostDraft(input: Omit<Post, "publishedAt" | "status">): Post {
  return {
    ...input,
    publishedAt: null,
    status: "draft",
  };
}
