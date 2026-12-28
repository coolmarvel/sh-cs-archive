import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";
import { Timeline } from "./horizon";

suite("오래된 스냅숏과 청소", () => {
  const all = scenarios("ko");
  const swept = (s: number) => all[s].frames.map((f) => f.state.swept);
  const edge = (s: number) => all[s].frames.map((f) => f.state.edge);

  it("스냅숏을 쥔 동안에는 하나도 못 치우고, 놓으면 셋을 치운다", () => {
    expect(swept(0)).toEqual([null, null, null, 0, null, 3]);
    expect(edge(0)).toEqual([12, 12, 12, 12, 15, 15]);
  });

  it("아무도 볼 수 없는 버전까지 남는다", () => {
    const s = all[0].frames[3].state;
    expect(s.wanted).toEqual([100, 50]);
    expect(s.spans.filter((x) => !x.cleared).map((x) => x.value)).toEqual([100, 80, 60, 50]);
  });

  it("기본 수준은 문장이 끝나면 막지 않는다", () => {
    expect(swept(1)).toEqual([null, null, null, 3, null]);
    expect(edge(1)).toEqual([12, 12, 15, 15, 15]);
    expect(all[1].frames[4].state.wanted).toEqual([50]);
  });

  it("하는 중인 번호가 막고, 확정하면 풀린다", () => {
    expect(swept(2)).toEqual([null, null, 0, null, 2]);
    expect(edge(2)).toEqual([12, 12, 12, 15, 15]);
    expect(all[2].frames.map((f) => f.state.running)).toEqual([12, 12, 12, null, null]);
  });

  it("쥔 스냅숏으로 보이는 값은 고쳐도 그대로다", () => {
    const t = new Timeline();
    t.read();
    for (const value of [80, 60, 50]) t.update(value);
    expect(t.seenByT3()).toBe(100);
    t.read();
    expect(t.seenByT3()).toBe(50);
  });

  it("지운 번호가 기준과 같으면 남긴다", () => {
    const t = new Timeline();
    t.update(80); // 100 은 12번이 지웠다
    t.read(); // 13번부터는 끝나지 않은 것으로 친다
    t.update(60); // 80 은 13번이 지웠다
    expect(t.vacuum()).toBe(1);
    expect(t.all().map((s) => s.cleared)).toEqual([true, false, false]);
  });
});
