import { describe as group, expect, it } from "vitest";
import { Gate, OUTSIDE, scenarios } from "./frames";

const [meet, lone, pair] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("양쪽에서 함께 두드리기", () => {
  it("공유기는 안에서 말을 건 상대만 들여보낸다", () => {
    const gate = new Gate();
    expect(gate.lets(OUTSIDE.b)).toBe(false);
    gate.call(OUTSIDE.b);
    expect(gate.lets(OUTSIDE.b)).toBe(true);
    expect(gate.lets(OUTSIDE.a)).toBe(false);
  });

  it("S 는 둘을 다 본 뒤에야 알려 준다", () => {
    expect(meet.map((s) => Object.keys(s.seen).length)).toEqual([0, 1, 2, 2]);
    expect(meet.map((s) => s.told)).toEqual([false, false, false, true]);
  });

  it("한쪽만 두드리면 하나도 들어가지 않는다", () => {
    expect(lone.map((s) => s.knock?.name)).toEqual(["A1", "A1", "A2", "A5"]);
    expect(lone.slice(1).every((s) => s.knock?.fate === "dropped")).toBe(true);
    expect(lone.map((s) => s.sent.a)).toEqual([1, 1, 2, 5]);
    expect(lone.at(-1)?.got).toEqual({ a: 0, b: 0 });
    expect(lone.at(-1)?.table).toEqual({ a: OUTSIDE.b, b: null });
  });

  it("양쪽에서 두드리면 먼저 간 것만 버려진다", () => {
    expect(pair.map((s) => s.knock && `${s.knock.name} ${s.knock.fate}`)).toEqual([
      "A1 moving",
      "A1 dropped",
      "B1 moving",
      "B1 in",
      "A2 in",
      null,
    ]);
    expect(pair.at(-1)).toMatchObject({ open: true, sent: { a: 2, b: 1 }, got: { a: 1, b: 1 } });
  });
});
