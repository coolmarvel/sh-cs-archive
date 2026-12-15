import { describe, expect, it } from "vitest";
import { initPlayer, playerReducer, stepIntervalMs, type PlayerState } from "./player";

const at = (index: number, total = 5, playing = false): PlayerState => ({
  ...initPlayer(total),
  index,
  playing,
});

describe("playerReducer", () => {
  it("다음, 이전 단계는 처음과 끝에서 멈춘다", () => {
    expect(playerReducer(at(4), { type: "next" }).index).toBe(4);
    expect(playerReducer(at(0), { type: "prev" }).index).toBe(0);
    expect(playerReducer(at(2), { type: "next" }).index).toBe(3);
  });

  it("직접 이동하면 재생이 멈추고 범위를 벗어난 위치는 잘린다", () => {
    const s = playerReducer(at(1, 5, true), { type: "seek", index: 99 });
    expect(s).toMatchObject({ index: 4, playing: false });
    expect(playerReducer(at(1), { type: "seek", index: -3 }).index).toBe(0);
  });

  it("끝에서 재생하면 처음부터 다시 재생한다", () => {
    expect(playerReducer(at(4), { type: "play" })).toMatchObject({ index: 0, playing: true });
  });

  it("자동 진행은 마지막 단계에 닿으면 스스로 멈춘다", () => {
    let s = playerReducer(at(0), { type: "play" });
    for (let i = 0; i < 10; i++) s = playerReducer(s, { type: "tick" });
    expect(s).toMatchObject({ index: 4, playing: false });
  });

  it("정지 상태의 tick 은 아무것도 바꾸지 않는다", () => {
    const s = at(2);
    expect(playerReducer(s, { type: "tick" })).toBe(s);
  });

  it("프레임이 하나뿐이면 재생하지 않는다", () => {
    expect(playerReducer(initPlayer(1), { type: "play" }).playing).toBe(false);
  });

  it("새 프레임을 불러오면 처음으로 돌아가고 속도는 유지한다", () => {
    const fast = playerReducer(at(3), { type: "speed", speed: 2 });
    expect(playerReducer(fast, { type: "load", total: 8 })).toEqual({
      index: 0,
      total: 8,
      playing: false,
      speed: 2,
    });
  });

  it("속도가 빠를수록 단계 간격이 짧다", () => {
    expect(stepIntervalMs(2)).toBeLessThan(stepIntervalMs(1));
  });
});
