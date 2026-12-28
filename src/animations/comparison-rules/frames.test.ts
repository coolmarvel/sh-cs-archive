import { describe as suite, expect, it } from "vitest";
import { insertionSort, type Card } from "../insertion-sort/cards";
import {
  NUMBERS,
  bySubtraction,
  linksOf,
  loserFirst,
  notLarger,
  scenarios,
  toInt8,
} from "./frames";

const hands: Card[] = ["scissors", "rock", "paper"].map((id) => ({ id, key: 0 }));
const orders = (cards: readonly Card[]): Card[][] =>
  cards.length < 2
    ? [[...cards]]
    : cards.flatMap((c, i) =>
        orders([...cards.slice(0, i), ...cards.slice(i + 1)]).map((rest) => [c, ...rest]),
      );

suite("견주는 규칙 (CASE-579)", () => {
  it("가위바위보는 여섯 차례 모두 어긋나는 짝이 있다", () => {
    const broken = orders(hands).map(
      (line) => linksOf(line, loserFirst).filter((l) => l.verdict === "breaks").length,
    );
    expect(broken).toHaveLength(6);
    expect(Math.min(...broken)).toBe(1);
  });

  it("같은 셋이라도 처음 놓인 차례에 따라 정렬 결과가 달라진다", () => {
    const results = orders(hands).map((line) =>
      insertionSort(line, loserFirst)
        .line.map((c) => c.id)
        .join(" "),
    );
    expect(new Set(results).size).toBe(3);
  });

  it("8비트에서 빼면 -100 과 100 의 앞뒤가 뒤집히고, 셋이 돌고 돈다", () => {
    expect([toInt8(-120), toInt8(-80), toInt8(-200), toInt8(200)]).toEqual([-120, -80, 56, -56]);
    const [a, b, c] = NUMBERS.map((key, i) => ({ id: `n${i}`, key }));
    expect([bySubtraction(a, b), bySubtraction(b, c), bySubtraction(a, c)]).toEqual([
      true,
      true,
      false,
    ]);
    expect(bySubtraction(c, a)).toBe(true);
  });

  it("작거나 같으면 앞이라는 규칙은 같은 둘에게 양쪽 다 그렇다고 한다", () => {
    const [x, y] = [
      { id: "x", key: 5 },
      { id: "y", key: 5 },
    ];
    expect([notLarger(x, y), notLarger(y, x)]).toEqual([true, true]);
  });

  it("장면의 판정이 규칙으로 다시 센 것과 같다", () => {
    const [handsRow] = scenarios("en");
    for (const { state } of handsRow.frames)
      for (const l of state.links)
        expect(l.verdict).toBe(
          loserFirst(state.line[l.from], state.line[l.to]) ? "fits" : "breaks",
        );
  });
});
