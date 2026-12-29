import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";
import { canFollow, common, follow, rewind, type Entry } from "./split";

const [forks, joins, rewinds] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const text = (log: readonly Entry[]) => log.map((e) => `${e.order}/${e.line}`).join(" ");

describe("타임라인과 되감기 장면", () => {
  it("받은 곳 뒤에서 갈라지고, 같은 자리에 다른 기록이 놓인다", () => {
    expect(forks.map((s) => s.split)).toEqual([null, 2, 2, 2, 2]);
    expect(text(forks[3].top.log)).toBe("1/1 2/1 3/1");
    expect(text(forks[3].bottom.log)).toBe("1/1 2/1 4/2");
  });

  it("갈라진 곳 앞에 있는 서버는 두 타임라인을 차례로 이어 받는다", () => {
    expect(joins.map((s) => text(s.top.log))).toEqual(["1/1", "1/1", "1/1 2/1", "1/1 2/1 4/2"]);
  });

  it("지나친 서버는 이을 수 없고, 되감으면 저만 가진 기록이 사라진다", () => {
    const [old, fresh] = [rewinds[0].top.log, rewinds[0].bottom.log];
    expect([common(old, fresh), canFollow(old, fresh)]).toEqual([2, false]);
    expect(() => follow(old, fresh)).toThrow("지나쳤다");
    expect(rewind(old, fresh, 1).pages).toEqual([1, 2]);
    expect(() => rewind(old, fresh, 3)).toThrow();
    expect(rewinds.map((s) => s.pages?.changed)).toEqual([[], [], [1, 2], [1, 2], []]);
    expect(text(rewinds[4].top.log)).toBe(text(rewinds[4].bottom.log));
  });

  it("말로 옮긴 상태", () => {
    expect(say(forks[3])).toContain("같은 자리에 다른 기록");
    expect(say(rewinds[2])).toContain("바꿀 페이지 2, 3");
  });
});
