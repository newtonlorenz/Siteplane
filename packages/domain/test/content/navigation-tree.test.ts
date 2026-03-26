import { describe, expect, it } from "vitest";

import { validateNavigationTree } from "../../src/content/navigation/navigation-tree";

describe("navigation tree", () => {
  it("accepts a well-formed navigation tree", () => {
    expect(
      validateNavigationTree([
        {
          id: "nav_home",
          label: "Home",
          pageId: "page_home",
        },
        {
          children: [
            {
              id: "nav_blog_latest",
              label: "Latest",
              pageId: "page_blog_latest",
            },
          ],
          id: "nav_blog",
          label: "Blog",
          pageId: "page_blog",
        },
      ]),
    ).toEqual([]);
  });

  it("rejects duplicate navigation node ids", () => {
    expect(
      validateNavigationTree([
        {
          id: "nav_blog",
          label: "Blog",
          pageId: "page_blog",
        },
        {
          id: "nav_blog",
          label: "Blog again",
          pageId: "page_blog_archive",
        },
      ]),
    ).toContainEqual(
      expect.objectContaining({
        field: "id",
      }),
    );
  });
});
