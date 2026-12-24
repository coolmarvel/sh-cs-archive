import { describe as vitestDescribe, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

vitestDescribe("numeric-and-symbolic-chmod frames", () => {
  it("ko, en 모두 2개 시나리오와 4개 프레임을 만든다", () => {
    for (const locale of ["ko", "en"] as const) {
      const list = scenarios(locale);
      expect(list).toHaveLength(2);
      for (const sc of list) {
        expect(sc.frames).toHaveLength(4);
        for (const f of sc.frames) {
          expect(f.caption.length).toBeGreaterThan(10);
          expect(describe(f.state).length).toBeGreaterThan(5);
        }
      }
    }
  });

  it("8진수 마지막 프레임은 rwx|r-x|r-- 이고 기호 생략 +w 는 0644 다", () => {
    const [octal, sym] = scenarios("ko");
    const lastOctal = octal.frames[3].state;
    expect(lastOctal.mode).toBe("octal");
    if (lastOctal.mode === "octal") {
      expect(lastOctal.cells.map((c) => c.rwx)).toEqual(["rwx", "r-x", "r--"]);
    }
    const omit = sym.frames[2].state;
    const explicit = sym.frames[3].state;
    if (omit.mode === "symbolic" && explicit.mode === "symbolic") {
      expect(omit.afterSub).toBe("0644");
      expect(explicit.afterSub).toBe("0666");
    }
  });
});
