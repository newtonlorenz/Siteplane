import { describe, expect, it } from "vitest";

import {
  parseSiteSettingsWriteInput,
  validateSiteSettingsWriteInput,
} from "../../../src/content/settings/site-settings";

describe("site settings write input", () => {
  it("accepts the fixed public site-settings schema", () => {
    expect(
      parseSiteSettingsWriteInput(
        {
          canonicalUrl: "https://nocturne-frame.test",
          tagline: "Stories staged like cinema.",
          title: "Nocturne Frame",
        },
        "site_primary",
      ),
    ).toEqual({
      canonicalUrl: "https://nocturne-frame.test",
      siteId: "site_primary",
      tagline: "Stories staged like cinema.",
      title: "Nocturne Frame",
    });
  });

  it("rejects unknown fields", () => {
    expect(
      validateSiteSettingsWriteInput({
        contactEmail: "studio@nocturne-frame.test",
        title: "Nocturne Frame",
      }),
    ).toContainEqual(
      expect.objectContaining({
        code: "invalid_input",
        field: "contactEmail",
      }),
    );
  });

  it("rejects missing titles", () => {
    expect(
      validateSiteSettingsWriteInput({
        title: "   ",
      }),
    ).toContainEqual(
      expect.objectContaining({
        code: "invalid_input",
        field: "title",
      }),
    );
  });
});
