import { describe, expect, it } from "vitest";

import { canTransitionBackupStatus } from "../../src/backups/backup";

describe("backup lifecycle", () => {
  it("allows a pending backup to complete", () => {
    expect(canTransitionBackupStatus("pending", "ready")).toBe(true);
  });

  it("rejects ready backups returning to pending", () => {
    expect(canTransitionBackupStatus("ready", "pending")).toBe(false);
  });

  it("allows restore operations to finish", () => {
    expect(canTransitionBackupStatus("restoring", "restored")).toBe(true);
  });
});
