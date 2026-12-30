import { describe, expect, it } from "vitest";
import { ADDRESS, CHANGED, FULL, OPEN, TYPED, scenarios } from "./frames";
import { PARTS, complete, cut, join, workBetween } from "./parts";

const [where, fill, swap] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));

describe("CASE-716 URL 의 조각", () => {
  it("자른 조각을 이어 붙이면 원래 글자이고, 브라우저의 URL 과 같은 자리에서 잘린다", () => {
    for (const url of [FULL, OPEN, ...Object.values(CHANGED), "http://a.example:8080/x?y#z"]) {
      const p = cut(url);
      const real = new URL(url);
      expect(join(p)).toBe(url);
      expect([p.scheme, p.host, p.path, p.query, p.fragment]).toEqual([
        `${real.protocol}//`,
        real.hostname,
        real.pathname,
        real.search,
        real.hash,
      ]);
    }
  });

  it("빠진 조각을 채운 것은 브라우저가 푼 URL 과 같다. 기본 포트는 다시 적을 때 빠진다", () => {
    expect(join(complete(cut(TYPED)))).toBe("https://example.com:443/");
    expect(new URL("https://example.com:443/").href).toBe(new URL("https://Example.com").href);
    expect(join(complete(cut("http://A.example/b")))).toBe("http://a.example:80/b");
  });

  it("바꾼 조각에 따라 다시 할 일이 정해진다", () => {
    const from = cut(OPEN);
    const does = (url: string) =>
      Object.entries(workBetween(from, cut(url))).flatMap(([name, on]) => (on ? [name] : []));
    expect(does(CHANGED.fragment)).toEqual([]);
    expect(does(CHANGED.query)).toEqual(["request"]);
    expect(does(CHANGED.host)).toEqual(["lookup", "connect", "request"]);
    expect(does(OPEN.replace("https", "http"))).toEqual(["connect", "request"]);
    expect(does(OPEN.replace(".com/", ".com:443/"))).toEqual([]);
  });

  it("장면: 요청에 실리는 것은 경로와 쿼리뿐이고 # 뒤는 어디에도 나가지 않는다", () => {
    const sent = [...where, ...swap].flatMap(({ talk }) => (talk && !talk.back ? [talk.text] : []));
    expect(sent).toContain("/memo/list?q=tree&page=2");
    expect(sent).toContain(`${ADDRESS}:443`);
    expect(sent.join(" ")).not.toContain("#");
  });

  it("장면: 끝에는 모든 조각의 뜻을 말했고, 채운 URL 에는 쿼리와 프래그먼트만 비어 있다", () => {
    expect(where.at(-1)!.told).toEqual([...PARTS]);
    expect(PARTS.filter((part) => !fill.at(-1)!.pieces[part])).toEqual(["query", "fragment"]);
    expect(swap.at(-1)!.table!.map(({ part }) => part)).toEqual(["fragment", "query", "host"]);
  });
});
