import { describe, expect, it } from "vitest";
import { searchDocs } from "@/lib/search";
import { allSections } from "./catalog";
import { buildSearchIndex } from "./search-index";

describe("검색 색인 (CASE-059)", () => {
  it("모든 주제와 묶음 페이지가 레슨 앞에 한 번씩 든다", () => {
    for (const locale of ["ko", "en"] as const) {
      const docs = buildSearchIndex(locale);
      const pages = docs.filter((d) => d.page);
      expect(pages).toHaveLength(allSections().length);
      expect(docs.slice(0, pages.length).every((d) => d.page)).toBe(true);
      expect(new Set(pages.map((d) => d.href)).size).toBe(pages.length);
    }
  });
  it('"리눅스" 의 첫 결과는 리눅스 묶음 페이지, 영어는 /en 주소', () => {
    expect(searchDocs(buildSearchIndex("ko"), "리눅스")[0]).toMatchObject({
      kind: "page",
      label: "리눅스",
      context: "운영체제",
      href: "/learn/os/linux/",
    });
    expect(searchDocs(buildSearchIndex("en"), "linux")[0]).toMatchObject({
      kind: "page",
      href: "/en/learn/os/linux/",
    });
  });
});
