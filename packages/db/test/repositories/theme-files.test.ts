import { describe, expect, it } from "vitest";

import { ThemeFilesRepository } from "../../src/repositories/theme-files";
import { createDbHarness } from "../helpers";

describe("ThemeFilesRepository", () => {
  it("rejects unsafe paths", async () => {
    const harness = await createDbHarness();

    try {
      const repository = new ThemeFilesRepository(harness.stateStore);
      await expect(repository.put("../escape.njk", "bad")).rejects.toThrow(
        "Theme paths must stay inside the site workspace.",
      );
    } finally {
      await harness.cleanup();
    }
  });
});
