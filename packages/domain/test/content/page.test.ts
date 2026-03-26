import { describe, expect, it } from "vitest";

import { createPageDraft, validatePageInput } from "../../src/content/pages/page";

describe("page domain", () => {
  it("accepts a valid top-level page", () => {
    expect(
      validatePageInput({
        id: "page_home",
        path: "/",
        slug: "home",
        title: "Home",
      }),
    ).toEqual([]);

    expect(
      createPageDraft({
        id: "page_home",
        path: "/",
        siteId: "site_primary",
        slug: "home",
        title: "Home",
      }).status,
    ).toBe("draft");
  });

  it("rejects self-parent relationships", () => {
    expect(
      validatePageInput({
        id: "page_about",
        parentId: "page_about",
        path: "/about",
        slug: "about",
        title: "About",
      }),
    ).toContainEqual(
      expect.objectContaining({
        field: "parentId",
      }),
    );
  });

  it("rejects paths without a leading slash", () => {
    expect(
      validatePageInput({
        id: "page_bad",
        path: "about",
        slug: "about",
        title: "About",
      }),
    ).toContainEqual(
      expect.objectContaining({
        field: "path",
      }),
    );
  });
});
