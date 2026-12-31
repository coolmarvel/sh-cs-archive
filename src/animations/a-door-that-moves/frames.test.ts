import { describe as group, expect, it } from "vitest";
import { Doors, scenarios, waitsFor } from "./frames";

const [same, moving, kind] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("상대마다 문이 바뀌는 공유기", () => {
  it("문이 그대로인 공유기는 누구에게나 같은 포트를, 바뀌는 공유기는 상대마다 다른 포트를 내준다", () => {
    const still = new Doors(false);
    expect(new Set([still.out("s1"), still.out("s2"), still.out("b")]).size).toBe(1);
    const moves = new Doors(true);
    expect(new Set([moves.out("s1"), moves.out("s2"), moves.out("b")]).size).toBe(3);
    expect(moves.out("s1")).toBe(moves.out("s1"));
    expect(moves.lets("b", moves.out("s1"))).toBe(false);
  });

  it("주소만 보는 공유기는 포트가 달라도 들여보낸다", () => {
    expect(waitsFor(15611, true, 48546)).toBe(false);
    expect(waitsFor(15611, false, 48546)).toBe(true);
  });

  it("문이 그대로면 들어가고, 바뀌면 양쪽 다 버려진다", () => {
    expect(same.map((s) => s.knock?.fate).filter(Boolean)).toEqual(["in"]);
    expect(same.at(-1)?.open).toBe(true);
    const fates = moving.filter((s) => s.knock).map((s) => `${s.knock?.from} ${s.knock?.fate}`);
    expect(fates).toEqual(["b dropped", "a moving", "a dropped"]);
    expect(moving.some((s) => s.open)).toBe(false);
    // 듣기만 해서는 안 된다. B 가 두드린 뒤에야 B 의 공유기가 기다린다
    expect(moving.map((s) => s.waiting)).toEqual([false, false, false, true, true, true]);
  });

  it("상대가 주소만 보면 문이 바뀌어도 이어진다", () => {
    expect(kind.filter((s) => s.knock).map((s) => s.knock?.fate)).toEqual(["moving", "in", "in"]);
    expect(kind.at(-1)).toMatchObject({ open: true, told: 15611 });
  });
});
