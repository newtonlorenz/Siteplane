import { describe, expect, it } from "vitest";

import { detectThemeFileKind, validateThemeFilePath } from "../../src/theme/theme-file-rules";

describe("theme file rules", () => {
  it("classifies allowed theme files", () => {
    expect(detectThemeFileKind("layouts/base.njk")).toBe("template");
    expect(detectThemeFileKind("assets/site.css")).toBe("stylesheet");
    expect(detectThemeFileKind("assets/logo.svg")).toBe("asset");
    expect(detectThemeFileKind("assets/site.js")).toBe("asset");
  });

  it("rejects path traversal", () => {
    expect(validateThemeFilePath("../secrets.txt")).toContainEqual(
      expect.objectContaining({
        code: "invalid_path",
      }),
    );
  });

  it("still rejects unsupported executable extensions", () => {
    expect(validateThemeFilePath("layouts/base.ts")).toContainEqual(
      expect.objectContaining({
        code: "unsupported_extension",
      }),
    );
  });
});
