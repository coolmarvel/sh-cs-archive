import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import {
  CARDS,
  EVEN,
  OFTEN,
  TARGETS,
  input,
  looked,
  mean,
  scenarios,
  type SearchState,
} from "./frames";

suite("최선, 최악, 평균 (CASE-855)", () => {
  it("맨 앞은 한 장, 맨 끝과 없는 값은 여덟 장이다", () => {
    expect(TARGETS.map((target) => looked(CARDS, target))).toEqual([1, 8, 8]);
    expect(CARDS).not.toContain(TARGETS[2]);
  });

  it("고르게 찾으면 36장, 평균은 (n + 1) / 2 인 4.5 다", () => {
    expect(EVEN.map((look) => look.count)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(mean(EVEN)).toBe((CARDS.length + 1) / 2);
  });

  it("맨 앞의 것을 자주 찾으면 18장, 평균은 2.25 다", () => {
    expect(OFTEN.map((look) => look.count)).toEqual([1, 1, 1, 1, 1, 2, 3, 8]);
    expect(mean(OFTEN)).toBe(2.25);
  });

  it("선을 넘는 줄과 모자란 줄이 짝지어 같은 몫을 주고받는다", () => {
    const gaps = EVEN.map((look) => look.count - mean(EVEN));
    expect(gaps.filter((gap) => gap > 0)).toHaveLength(4);
    gaps.forEach((gap, i) => expect(gap).toBe(-gaps[gaps.length - 1 - i]));
    expect(scenarios("ko")[1].frames.at(-1)!.state).toMatchObject({ level: true, done: true });
  });
});

suite("직접 입력 (CASE-855)", () => {
  it("있으면 처음 나오는 자리까지, 없으면 모두 보고, 평균은 카드마다 한 번씩 찾은 값이다", () => {
    for (const { label, values, frames } of typed(input, "ko", 100)) {
      const [cards, target] = values as [number[], number];
      const { seen, found } = frames.at(-1)!.state as SearchState;
      let n = 0;
      for (const card of cards) {
        n++;
        if (card === target) break;
      }
      expect(seen, label).toBe(n);
      expect(found === null ? undefined : cards[found], label).toBe(
        cards.includes(target) ? target : undefined,
      );
      const each = cards.map((card) => cards.indexOf(card) + 1);
      const average = each.reduce((a, b) => a + b, 0) / cards.length;
      expect(frames.at(-1)!.caption, label).toContain(`평균 ${Math.round(average * 100) / 100}번`);
    }
  });
});
