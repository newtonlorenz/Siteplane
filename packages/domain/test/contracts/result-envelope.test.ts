import { describe, expect, it } from "vitest";

import { err, ok } from "../../src/contracts/result-envelope";

describe("result envelope", () => {
  it("wraps success payloads", () => {
    expect(ok({ siteId: "site_primary" })).toEqual({
      data: {
        siteId: "site_primary",
      },
      ok: true,
    });
  });

  it("wraps structured errors", () => {
    expect(err("invalid_path", "Theme path must stay inside the site workspace.")).toEqual({
      error: {
        code: "invalid_path",
        message: "Theme path must stay inside the site workspace.",
      },
      ok: false,
    });
  });
});
