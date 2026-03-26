export const releaseStatuses = ["pending", "ready", "failed", "live", "rolled_back"] as const;
export const releaseKinds = ["preview", "live"] as const;

export type ReleaseKind = (typeof releaseKinds)[number];
export type ReleaseStatus = (typeof releaseStatuses)[number];

export interface Release {
  kind: ReleaseKind;
  status: ReleaseStatus;
}

const releaseTransitions: Record<ReleaseStatus, ReleaseStatus[]> = {
  failed: [],
  live: ["rolled_back"],
  pending: ["failed", "ready"],
  ready: ["live"],
  rolled_back: [],
};

export function canTransitionReleaseStatus(from: ReleaseStatus, to: ReleaseStatus): boolean {
  return releaseTransitions[from].includes(to);
}

export function canPromoteRelease(release: Release): boolean {
  return release.status === "ready";
}

export function canRollbackToRelease(release: Release): boolean {
  return release.status === "ready" || release.status === "live";
}
