import { describe, expect, it, vi } from "vitest";

import { ok } from "../../domain/src/contracts/result-envelope";
import { SiteplaneClient } from "../src/client";

describe("SiteplaneClient", () => {
  it("adds bearer auth and unwraps success envelopes", async () => {
    const fetchImpl = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      expect(headers.get("authorization")).toBe("Bearer secret-token");

      return new Response(
        JSON.stringify(
          ok({
            counts: {
              assets: 0,
              docs: 1,
              pages: 3,
              posts: 1,
              themeFiles: 6,
            },
            liveReleaseId: null,
            site: {
              id: "site_primary",
              name: "Primary Site",
              slug: "primary",
            },
          }),
        ),
        {
          headers: {
            "content-type": "application/json",
          },
          status: 200,
        },
      );
    });
    const client = new SiteplaneClient({
      baseUrl: "http://cms.test",
      fetchImpl,
      token: "secret-token",
    });

    const result = await client.inspectSite();

    expect(result.site.id).toBe("site_primary");
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("throws typed API errors for failed envelopes", async () => {
    const fetchImpl = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            error: {
              code: "invalid_path",
              message: "Theme file path is required.",
            },
            ok: false,
          }),
          {
            headers: {
              "content-type": "application/json",
            },
            status: 400,
          },
        ),
    );
    const client = new SiteplaneClient({
      baseUrl: "http://cms.test",
      fetchImpl,
      token: "secret-token",
    });

    await expect(client.getThemeFile("")).rejects.toMatchObject({
      code: "invalid_path",
      statusCode: 400,
    });
  });
});
