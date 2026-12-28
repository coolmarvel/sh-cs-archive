// 정렬된 두 줄을 합치는 셈 (DSA-005). 병합 정렬 장면도 함께 쓴다. 순수 함수만 둔다.
import { smaller, type Before, type Card } from "../insertion-sort/cards";

export interface MergeStep {
  /** 옮긴 카드 */
  card: Card;
  from: "left" | "right";
  /** 맨 앞 둘을 견주고 옮겼는가. 한쪽이 비면 견줄 것이 없다 */
  compared: boolean;
}

export interface Merged {
  out: Card[];
  steps: MergeStep[];
  /** 견준 횟수 */
  compares: number;
}

/** 두 줄의 맨 앞만 견주어 작은 것을 옮긴다. 같으면 왼쪽이 먼저다 */
export function merge(
  left: readonly Card[],
  right: readonly Card[],
  before: Before = smaller,
): Merged {
  const steps: MergeStep[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length || j < right.length) {
    const compared = i < left.length && j < right.length;
    const takeRight = compared ? before(right[j], left[i]) : i >= left.length;
    steps.push(
      takeRight
        ? { card: right[j++], from: "right", compared }
        : { card: left[i++], from: "left", compared },
    );
  }
  return {
    out: steps.map((s) => s.card),
    steps,
    compares: steps.filter((s) => s.compared).length,
  };
}

/** 옆끼리 한 번씩 합친다. 짝이 없는 줄은 그대로 올라간다 */
export function mergePass(lines: readonly (readonly Card[])[], before: Before = smaller) {
  const next: Card[][] = [];
  let compares = 0;
  for (let k = 0; k < lines.length; k += 2) {
    if (k + 1 === lines.length) {
      next.push([...lines[k]]);
      continue;
    }
    const m = merge(lines[k], lines[k + 1], before);
    next.push(m.out);
    compares += m.compares;
  }
  return { lines: next, compares };
}

/** 한 장짜리 줄에서 시작해 한 줄이 될 때까지 합친다. levels[0] 이 처음 모습이다 */
export function mergeSort(cards: readonly Card[], before: Before = smaller) {
  const levels: Card[][][] = [cards.map((c) => [c])];
  const compares: number[] = [];
  while (levels[levels.length - 1].length > 1) {
    const pass = mergePass(levels[levels.length - 1], before);
    levels.push(pass.lines);
    compares.push(pass.compares);
  }
  return { levels, compares, line: levels[levels.length - 1][0] ?? [] };
}
