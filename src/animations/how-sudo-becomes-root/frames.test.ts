import { describe as group, expect, it } from "vitest";
import { KIM, exec, forget, ask, scenarios, type MemoryState, type PathState } from "./frames";

group("how-sudo-becomes-root", () => {
  it("s 표시가 있으면 유효 번호만 파일의 임자가 된다", () => {
    const shell = { real: KIM, effective: KIM };
    expect(exec(shell, { owner: 0, setuid: true })).toEqual({ real: KIM, effective: 0 });
    expect(exec(shell, { owner: 0, setuid: false })).toEqual(shell);
  });
  it("셸의 번호는 끝까지 1001 이고, 명령은 둘 다 0 이다", () => {
    const steps = scenarios("ko")[0].frames.map(({ state }) => state as PathState);
    for (const { shell } of steps) expect(shell).toEqual({ real: KIM, effective: KIM });
    expect(steps.find(({ child }) => child)?.child).toEqual({ real: 0, effective: 0 });
  });
  it("검사를 하나씩 지난다", () => {
    const steps = scenarios("ko")[0].frames.map(({ state }) => (state as PathState).passed.length);
    expect(steps).toEqual([0, 0, 1, 2, 3, 3]);
  });
  it("기억이 남은 창은 묻지 않고, 창마다 따로다", () => {
    const steps = scenarios("ko")[2].frames.map(({ state }) => (state as MemoryState).terminals);
    expect(steps.map(([one, two]) => [one.asked, two.asked])).toEqual([
      [true, null],
      [false, null],
      [null, true],
      [true, null],
      [null, true],
      [null, null],
      [null, null],
    ]);
    expect(steps[2][0].left).toBe(14);
    expect(steps[4].map(({ left }) => left)).toEqual([14, 15]);
    expect(ask({ command: null, asked: null, left: 0 }, "x").asked).toBe(true);
  });
  it("-k 는 친 창만, -K 는 모든 창의 기억을 지운다", () => {
    const steps = scenarios("ko")[2].frames.map(({ state }) => (state as MemoryState).terminals);
    expect(steps.slice(5).map((pair) => pair.map(({ left }) => left))).toEqual([
      [0, 14],
      [0, 0],
    ]);
    expect(forget(steps[4], "sudo -k")[1]).toBe(steps[4][1]);
  });
});
