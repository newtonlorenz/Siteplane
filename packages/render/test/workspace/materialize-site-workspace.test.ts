import { describe, expect, it } from "vitest";

import { materializeSiteWorkspace } from "../../src/workspace/materialize-site-workspace";
import { createRenderHarness } from "../helpers";

describe("materializeSiteWorkspace", () => {
  it("writes theme files and exported content data", async () => {
    const harness = await createRenderHarness();

    try {
      const snapshot = await harness.stateStore.exportSnapshot();

      await materializeSiteWorkspace(harness.blobStore, snapshot, "workspaces/test");

      expect(await harness.blobStore.exists("workspaces/test/theme/layouts/base.njk")).toBe(true);
      expect(await harness.blobStore.exists("workspaces/test/data/site.json")).toBe(true);
    } finally {
      await harness.cleanup();
    }
  });
});
