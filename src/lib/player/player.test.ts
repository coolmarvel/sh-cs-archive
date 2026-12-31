import { describe, expect, it } from "vitest";
import { STEP_MS, initPlayer, playerReducer, stepIntervalMs, type PlayerState } from "./player";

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

  it("이어서 재생할 것이 있으면(hold) 마지막 단계도 제 시간만큼 보인다 (ADR-0025)", () => {
    const held = playerReducer(at(3, 5, true), { type: "tick", hold: true });
    expect(held).toMatchObject({ index: 4, playing: true });
    // 이어질 것이 없으면 그 자리에서 멈춘다
    expect(playerReducer(held, { type: "pause" })).toMatchObject({ index: 4, playing: false });
  });

  it("새 단계들은 처음에서 기다린다. 재생하며 보던 중이라고 알려 주면 바로 재생한다 (ADR-0025)", () => {
    const load = { type: "load", total: 8 } as const;
    expect(playerReducer(at(2, 5, true), load)).toMatchObject({ index: 0, playing: false });
    expect(playerReducer(at(4), { ...load, playing: true })).toMatchObject({
      index: 0,
      total: 8,
      playing: true,
    });
  });

  it("앞 재생기의 속도와 재생을 이어받는다. 단계가 하나뿐이면 재생하지 않는다", () => {
    expect(initPlayer(5, 2, true)).toEqual({ index: 0, total: 5, playing: true, speed: 2 });
    expect(initPlayer(1, 2, true).playing).toBe(false);
    expect(initPlayer(5)).toEqual({ index: 0, total: 5, playing: false, speed: 1 });
  });

  it("정지 상태의 tick 은 아무것도 바꾸지 않는다", () => {
    const s = at(2);
    expect(playerReducer(s, { type: "tick" })).toBe(s);
    expect(playerReducer(s, { type: "tick", hold: true })).toBe(s);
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

  it("설명이 길수록 오래 머물되 1배속에서 2.4초와 5.5초 사이다 (CASE-361)", () => {
    expect(stepIntervalMs(1)).toBe(STEP_MS.min);
    expect(stepIntervalMs(1, "짧은 글.")).toBe(2400);
    // 40자 = 1400 + 45 x 40
    expect(stepIntervalMs(1, "가".repeat(40))).toBe(3200);
    // 영어는 글자 수가 두 배여도 같은 시간
    expect(stepIntervalMs(1, "a".repeat(80))).toBe(3200);
    expect(stepIntervalMs(1, "가".repeat(400))).toBe(STEP_MS.max);
    expect(stepIntervalMs(2, "가".repeat(40))).toBe(1600);
  });
});
