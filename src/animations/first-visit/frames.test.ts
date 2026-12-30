import { describe, expect, it } from "vitest";
import { LAB, ROADS, scenarios } from "./frames";
import { total, trips, visit } from "./visit";

const [go, far] = scenarios("ko").map(({ frames }) => frames);
/** 실험에서 다 받기까지 잰 시간의 가운데 값 (ms). 왕복이 같은 길의 순서대로 */
const MEASURED: Record<number, number> = { 100: 553, 20: 233, 300: 1353 };

describe("CASE-720 첫 방문의 왕복", () => {
  it("구간은 빈틈없이 이어지고, 웹 서버와의 왕복은 넷이다", () => {
    const spans = visit(LAB);
    expect(spans.map(({ until }) => until)).toEqual([80, 180, 280, 440, 540]);
    spans.slice(1).forEach(({ from }, i) => expect(from).toBe(spans[i].until));
    expect(trips(spans)).toBe(4);
  });

  it("셈한 시간은 잰 시간보다 조금 작다. 컴퓨터 안에서 드는 시간을 빼고 셈했기 때문이다", () => {
    for (const road of ROADS.filter(({ app }) => app)) {
      const gap = MEASURED[road.rtt] - total(road);
      expect(gap).toBeGreaterThan(0);
      expect(gap).toBeLessThan(15);
    }
  });

  it("왕복의 길이만 바꾸면 그 차이의 네 배만큼 달라진다", () => {
    expect(total(ROADS[2]) - total(ROADS[0])).toBe(4 * 200);
    expect(total(ROADS[2]) - total(ROADS[3])).toBe(LAB.app);
  });

  it("설명에 적은 시간은 그 단계의 시간이다", () => {
    for (const { state, caption } of go.slice(1, 6))
      expect(caption).toContain(`${visit(LAB)[state.legs.length - 1].until} ms`);
    for (const { state, caption } of far.slice(0, 3))
      expect(caption).toContain(`${total(state.roads.at(-1)!)} ms`);
  });
});
