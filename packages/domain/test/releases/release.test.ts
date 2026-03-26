import { describe, expect, it } from "vitest";

import {
  canPromoteRelease,
  canRollbackToRelease,
  canTransitionReleaseStatus,
} from "../../src/releases/release";

describe("release lifecycle", () => {
  it("allows pending releases to become ready", () => {
    expect(canTransitionReleaseStatus("pending", "ready")).toBe(true);
  });

  it("does not allow ready releases to return to pending", () => {
    expect(canTransitionReleaseStatus("ready", "pending")).toBe(false);
  });

  it("only promotes ready releases", () => {
    expect(canPromoteRelease({ kind: "preview", status: "ready" })).toBe(true);
    expect(canPromoteRelease({ kind: "preview", status: "failed" })).toBe(false);
  });

  it("only rolls back to immutable non-failed releases", () => {
    expect(canRollbackToRelease({ kind: "live", status: "live" })).toBe(true);
    expect(canRollbackToRelease({ kind: "preview", status: "failed" })).toBe(false);
  });
});
