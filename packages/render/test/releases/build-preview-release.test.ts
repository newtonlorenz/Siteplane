import { describe, expect, it } from "vitest";

import { buildPreviewRelease } from "../../src/releases/build-preview-release";
import { createRenderHarness } from "../helpers";

describe("buildPreviewRelease", () => {
  it("creates a preview artifact and URL", async () => {
    const harness = await createRenderHarness();

    try {
      const result = await buildPreviewRelease(harness.blobStore, harness.stateStore, "preview_1");

      expect(result.previewUrl).toBe("/preview/preview_1/");
      expect(await harness.blobStore.exists("releases/preview_1/site/index.html")).toBe(true);
    } finally {
      await harness.cleanup();
    }
  });
});
