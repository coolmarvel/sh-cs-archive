import { afterEach, describe, expect, it, vi } from "vitest";
import { loadSearchDocs, searchDocsPath } from "./search-docs";

afterEach(() => vi.unstubAllGlobals());

describe("검색 색인 받기 (ADR-0019)", () => {
  it("언어마다 파일이 하나다", () => {
    expect(searchDocsPath("ko")).toBe("/search/ko.json");
    expect(searchDocsPath("en")).toBe("/search/en.json");
  });

  it("실패하면 다시 받고, 한 번 받으면 다시 받지 않는다", async () => {
    const fetched = vi
      .fn<() => Promise<Response>>()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(Response.json([{ title: "리눅스" }]));
    vi.stubGlobal("fetch", fetched);
    await expect(loadSearchDocs("ko")).rejects.toThrow("/search/ko.json: 404");
    const [a, b] = await Promise.all([loadSearchDocs("ko"), loadSearchDocs("ko")]);
    expect(a).toEqual([{ title: "리눅스" }]);
    expect(b).toBe(a);
    expect(fetched).toHaveBeenCalledTimes(2);
  });
});
