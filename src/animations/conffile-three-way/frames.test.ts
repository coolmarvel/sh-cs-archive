import { describe as group, expect, it } from "vitest";
import { decide, describe, scenarios, settle } from "./frames";

group("고친 설정 파일과 새 판", () => {
  it("둘 다 달라졌을 때만 묻는다", () => {
    expect(decide({ old: "80", mine: "80", next: "80" })).toBe("keep");
    expect(decide({ old: "80", mine: "80", next: "8080" })).toBe("replace");
    expect(decide({ old: "80", mine: "9999", next: "80" })).toBe("keep");
    expect(decide({ old: "80", mine: "9999", next: "8080" })).toBe("ask");
    expect(decide({ old: "80", mine: "8080", next: "8080" })).toBe("keep");
  });

  it("고르지 않은 쪽도 이름을 바꿔 남긴다", () => {
    const conf = { old: "80", mine: "9999", next: "8080" };
    expect(settle(conf, "N").map(({ name, text }) => [name, text])).toEqual([
      ["shop.conf", "9999"],
      ["shop.conf.dpkg-dist", "8080"],
    ]);
    expect(settle(conf, "Y").map(({ name, text }) => [name, text])).toEqual([
      ["shop.conf", "8080"],
      ["shop.conf.dpkg-old", "9999"],
    ]);
  });

  it("물음은 둘째 장면의 첫 단계에서 나온다", () => {
    expect(describe(scenarios("en")[1].frames[1].state)).toBe(
      "old port=80, mine port=9999, new port=8080 | mine != old | new != old: ask",
    );
  });
});
