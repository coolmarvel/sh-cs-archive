import { describe as suite, expect, it } from "vitest";
import { SERVICE_SESSION, scenarios, visible, type PeopleState, type WindowState } from "./frames";

suite("세션 0 (CASE-536)", () => {
  const [hidden, people] = scenarios("ko");

  it("서비스가 띄운 창은 보이는 세션에 없고, 세션 1 의 프로그램이 띄운 창만 보인다", () => {
    const rows = hidden.frames.map((f) => f.state as WindowState);
    expect(rows.map((s) => s.dialog)).toEqual([null, null, 0, 0, 1]);
    expect(rows.map((s) => s.dialog !== null && s.dialog === visible(s))).toEqual([
      false,
      false,
      false,
      false,
      true,
    ]);
    // 멎는 것은 보이지 않는 창의 대답을 기다릴 때뿐이다
    expect(rows.filter((s) => s.stuck).map((s) => s.dialog)).toEqual([SERVICE_SESSION]);
  });

  it("사람마다 세션이 따로이고, 한 사람이 나가도 다른 사람의 세션은 남는다", () => {
    const rows = people.frames.map((f) => f.state as PeopleState);
    expect(rows.map((s) => s.people.map((p) => `${p.name}${p.id}`))).toEqual([
      ["sh1"],
      ["sh1", "kim2"],
      ["sh1", "kim2"],
      ["sh1"],
    ]);
    expect(rows.map((s) => s.shown)).toEqual([1, 2, 2, null]);
    const taken: number[] = rows.flatMap((s) => s.people.map((p) => p.id));
    expect(taken).not.toContain(SERVICE_SESSION);
  });
});
