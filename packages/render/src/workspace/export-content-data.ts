import type { SiteSnapshot } from "../../../db/src/state";
import type { BlobStore } from "../../../storage/src/blob-store";

export async function exportContentData(
  blobStore: BlobStore,
  snapshot: SiteSnapshot,
  workspaceKey: string,
): Promise<void> {
  await blobStore.writeJson(`${workspaceKey}/data/site.json`, {
    docs: snapshot.docs.map((entry) => entry.data),
    navigation: snapshot.navigation.data,
    pages: snapshot.pages.map((entry) => entry.data),
    posts: snapshot.posts.map((entry) => entry.data),
    site: snapshot.site,
    siteSettings: snapshot.siteSettings.data,
  });
}
