import {
  type CmsStateStore,
  capturePublishedSnapshot,
  createReleaseRecord,
  listSorted,
  markCurrentRevisionsPublished,
  restorePublishedSnapshot,
  retireLiveReleases,
  toReleaseView,
  touchRelease,
} from "../state";

export class ReleasesRepository {
  constructor(private readonly store: CmsStateStore) {}

  async create(kind: "live" | "preview", source: "preview" | "publish" | "rollback") {
    return this.store.write((state) => {
      const release = createReleaseRecord(state.site.id, { kind, source });
      state.releases[release.id] = release;
      return toReleaseView(release);
    });
  }

  async get(id: string) {
    return this.store.read((state) => {
      const release = state.releases[id];
      return release ? toReleaseView(release) : null;
    });
  }

  async list() {
    return this.store.read((state) =>
      listSorted(Object.values(state.releases)).reverse().map(toReleaseView),
    );
  }

  async markFailed(id: string, message: string) {
    return this.store.write((state) => {
      const release = state.releases[id];
      if (!release) {
        throw new Error(`Release '${id}' does not exist.`);
      }
      return toReleaseView(touchRelease(release, { errorMessage: message, status: "failed" }));
    });
  }

  async markReady(id: string, artifactKey: string, previewUrl: string | null) {
    return this.store.write((state) => {
      const release = state.releases[id];
      if (!release) {
        throw new Error(`Release '${id}' does not exist.`);
      }
      return toReleaseView(touchRelease(release, { artifactKey, previewUrl, status: "ready" }));
    });
  }

  async publish(id: string) {
    return this.store.write((state) => {
      const release = state.releases[id];
      if (!release) {
        throw new Error(`Release '${id}' does not exist.`);
      }
      if (release.status !== "ready") {
        throw new Error("Only ready releases can go live.");
      }
      retireLiveReleases(state, release.id);

      for (const record of Object.values(state.pages)) {
        markCurrentRevisionsPublished(record);
      }
      for (const record of Object.values(state.posts)) {
        markCurrentRevisionsPublished(record);
      }
      for (const record of Object.values(state.docs)) {
        markCurrentRevisionsPublished(record);
      }
      for (const record of Object.values(state.themeFiles)) {
        markCurrentRevisionsPublished(record);
      }
      for (const record of Object.values(state.assets)) {
        markCurrentRevisionsPublished(record);
      }
      markCurrentRevisionsPublished(state.navigation);
      markCurrentRevisionsPublished(state.siteSettings);
      touchRelease(release, {
        kind: "live",
        publishedSnapshot: capturePublishedSnapshot(state),
        status: "live",
      });
      state.liveReleaseId = release.id;

      return toReleaseView(release);
    });
  }

  async rollback(targetReleaseId: string) {
    return this.store.write((state) => {
      const target = state.releases[targetReleaseId];
      if (!target) {
        throw new Error(`Release '${targetReleaseId}' does not exist.`);
      }
      if (!target.artifactKey) {
        throw new Error("Cannot roll back to a release without an artifact.");
      }

      retireLiveReleases(state, target.id);
      if (target.publishedSnapshot) {
        restorePublishedSnapshot(state, target.publishedSnapshot);
      }
      state.liveReleaseId = target.id;
      touchRelease(target, { kind: "live", status: "live" });
      return toReleaseView(target);
    });
  }
}
