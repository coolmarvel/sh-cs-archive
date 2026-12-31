import { domainToASCII, domainToUnicode } from "node:url";
import { describe as suite, expect, it } from "vitest";
import { codePoint } from "@/lib/bytes";
import {
  BASIC,
  HOST,
  INSERT,
  bytesOf,
  cutQuery,
  describe,
  percentOf,
  readQuery,
  scenarios,
} from "./frames";
import { dnsName, punycode } from "./punycode";

suite("URL 의 글자", () => {
  it("글자를 UTF-8 바이트로 적고, 그것을 되돌리면 같은 글자다", () => {
    expect(codePoint("메")).toBe("U+BA54");
    expect(bytesOf("메")).toEqual(["EB", "A9", "94"]);
    expect(percentOf("é").join("")).toBe("%C3%A9");
    for (const text of ["메", "é", "가나다", "a b", "100%"])
      expect(decodeURIComponent(percentOf(text).join(""))).toBe(text);
  });

  it("쿼리는 자르고 나서 되돌린다", () => {
    expect(readQuery("q=R&D")).toEqual([
      { name: "q", value: "R" },
      { name: "D", value: "" },
    ]);
    expect(cutQuery("q=R%26D")).toEqual([{ name: "q", value: "R%26D" }]);
    expect(readQuery("q=R%26D")).toEqual([{ name: "q", value: "R&D" }]);
    expect(readQuery("q=R%2526D")).toEqual([{ name: "q", value: "R%26D" }]);
  });

  it("퓨니코드가 노드의 셈과 같다", () => {
    const names = [
      HOST,
      "한글.example",
      "münchen.example",
      "пример.example",
      "例え.example",
      "a가b나c.example",
      "straße.example",
      "example.com",
      "가나다라마바사.example",
    ];
    for (const name of names) {
      expect(dnsName(name)).toBe(domainToASCII(name));
      expect(domainToUnicode(dnsName(name))).toBe(name);
    }
  });

  it("ü 하나를 끼우는 수와 그것을 적은 글자", () => {
    expect(BASIC).toBe("bcher");
    expect(INSERT).toMatchObject({ code: 252, slots: 6, slot: 1, steps: 745 });
    expect(INSERT.steps).toBe((252 - 128) * 6 + 1);
    expect(INSERT.signs.map(({ sign }) => sign).join("")).toBe("kva");
    expect(INSERT.signs.reduce((sum, { value, weight }) => sum + value * weight, 0)).toBe(745);
    for (const { steps, signs } of punycode("a가b나c한글ü").inserts)
      expect(signs.reduce((sum, { value, weight }) => sum + value * weight, 0)).toBe(steps);
  });

  it("장면의 단계", () => {
    for (const locale of ["ko", "en"] as const) {
      const [letter, query, host] = scenarios(locale);
      expect([letter, query, host].map(({ frames }) => frames.length)).toEqual([7, 7, 7]);
      expect(describe(query.frames[1].state)).toBe("?q=R&D | cut at & | q = R | D = (empty)");
      expect(describe(query.frames[4].state)).toBe("?q=R%26D | q = R&D");
      expect(describe(query.frames[6].state)).toBe("?q=R%2526D | q = R%26D");
      expect(describe(host.frames[6].state)).toContain("DNS xn--bcher-kva.example");
    }
  });
});
