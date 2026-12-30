import { describe as group, expect, it } from "vitest";
import { describe, found, install, scenarios, update } from "./frames";

group("apt update 와 install", () => {
  it("update 는 목록만 바꾸고, install 은 깔린 것만 바꾼다", () => {
    const start = { repo: "1.2", list: "1.1", installed: "1.1" };
    expect(update(start)).toEqual({ repo: "1.2", list: "1.2", installed: "1.1" });
    expect(install(update(start))).toEqual({ repo: "1.2", list: "1.2", installed: "1.2" });
  });

  it("목록에 적힌 파일이 저장소에 없으면 아무것도 바뀌지 않는다", () => {
    const stale = { repo: "1.2", list: "1.1", installed: null };
    expect(found(stale)).toBe(false);
    expect(install(stale)).toBe(stale);
  });

  it("시나리오마다 마지막에는 셋이 같다", () => {
    for (const { frames } of scenarios("en")) {
      const { repo, list, installed } = frames.at(-1)!.state;
      expect([list, installed]).toEqual([repo, repo]);
    }
  });

  it("낡은 목록이면 옛 파일을 달라고 한다", () => {
    expect(describe(scenarios("en")[2].frames[2].state)).toBe(
      "apt install shop | repository 1.2, list 1.1, installed none | ask 1.1 | 404 Not Found",
    );
  });
});
