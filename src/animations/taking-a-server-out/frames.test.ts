import { describe as group, expect, it } from "vitest";
import {
  FALL,
  RISE,
  SERVERS,
  check,
  lost,
  scenarios,
  stillOpen,
  type DrainState,
  type Watch,
  type WatchState,
} from "./frames";

const [three, door, drain] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));
const watch = (s: unknown) => s as WatchState;

group("쓰러진 서버를 알아채고 빼기", () => {
  it("세 번 연달아 놓쳐야 빼고, 한 번이라도 대답하면 처음부터 센다", () => {
    let w: Watch = { health: "off", missed: 0, passed: 0, out: false };
    for (let i = 1; i < FALL; i++) w = check(w, "connect");
    expect([w.missed, w.out]).toEqual([FALL - 1, false]);
    expect(check({ ...w, health: "fine" }, "connect").missed).toBe(0);
    expect(check(w, "connect").out).toBe(true);
  });

  it("뺀 서버는 두 번 연달아 대답해야 도로 넣는다", () => {
    const once = check({ health: "fine", missed: 0, passed: 0, out: true }, "ask");
    expect([once.passed, once.out]).toEqual([RISE - 1, true]);
    expect(check(once, "ask").out).toBe(false);
  });

  it("알아챌 때까지 손님 셋에 하나가 실패하고, 뺀 뒤에는 늘지 않는다", () => {
    expect(three.map((s) => watch(s).failed)).toEqual([0, 1, 2, 3, 3, 3]);
    expect(three.map((s) => (watch(s).servers.s2.out ? 1 : 0))).toEqual([0, 0, 0, 0, 1, 0]);
  });

  it("연결만 살피면 500 을 내는 서버를 못 빼고, 답까지 살피면 뺀다", () => {
    expect(watch(door[1]).servers.s2.out).toBe(false);
    expect(watch(door[2]).servers.s2.out).toBe(true);
    const all = watch(door[4]).servers;
    expect(SERVERS.every((id) => all[id].out)).toBe(true);
    expect(lost(all)).toBe(SERVERS.length);
  });

  it("비우면 열린 연결이 줄기만 하다가 끊긴 것 없이 꺼진다", () => {
    const states = drain.map((s) => s as DrainState);
    expect(states[1].downloads.every(({ end }) => end === "cut")).toBe(true);
    const after = states.slice(2);
    expect(after.map(stillOpen)).toEqual([2, 1, 0]);
    expect(after.some((s) => s.downloads.some(({ end }) => end === "cut"))).toBe(false);
    expect(after.some((s) => s.fresh.includes("s2"))).toBe(false);
  });
});
