// 퀵 정렬의 셈 (DSA-005). 어떤 칸을 기준으로 고르고, 무리를 어떻게 다시 정렬했는지 한 번씩 적는다.
import type { Card } from "../insertion-sort/cards";
import { partitionLast } from "../quick-partition/partition";

export type PivotRule = (line: readonly Card[], from: number, to: number) => number;

/** 맨 끝을 기준으로 */
export const lastOne: PivotRule = (_, __, to) => to - 1;
/** 처음, 가운데, 끝 셋의 가운데값을 기준으로 */
export const middleOfThree: PivotRule = (line, from, to) => {
  const mid = from + Math.floor((to - from) / 2);
  const three = [from, mid, to - 1].sort((a, b) => line[a].key - line[b].key || a - b);
  return three[1];
};

export interface QuickStep {
  /** 가르고 난 뒤의 줄 */
  line: Card[];
  from: number;
  to: number;
  /** 기준이 앉은 칸 */
  at: number;
  pivot: string;
  /** 처음 무리에서 몇 겹 안쪽인가 */
  depth: number;
  compares: number;
}

/** 왼쪽 무리를 먼저 다 정렬하고 오른쪽으로 간다 */
export function quickSort(cards: readonly Card[], rule: PivotRule = lastOne) {
  let line = [...cards];
  const steps: QuickStep[] = [];
  const go = (from: number, to: number, depth: number) => {
    if (to - from < 2) return;
    const k = rule(line, from, to);
    [line[k], line[to - 1]] = [line[to - 1], line[k]];
    const p = partitionLast(line, from, to);
    line = p.line;
    steps.push({
      line: [...line],
      from,
      to,
      at: p.at,
      pivot: p.pivot.id,
      depth,
      compares: p.compares,
    });
    go(from, p.at, depth + 1);
    go(p.at + 1, to, depth + 1);
  };
  go(0, line.length, 0);
  return { line, steps, compares: steps.reduce((sum, s) => sum + s.compares, 0) };
}

/** k 번째 가르기까지 하고 나서 더는 움직이지 않는 칸. 기준이 앉은 칸과 한 장짜리 무리 */
export function settled(steps: readonly QuickStep[], upTo: number, n: number): boolean[] {
  const done = Array<boolean>(n).fill(false);
  for (const s of steps.slice(0, upTo + 1)) {
    done[s.at] = true;
    if (s.at - s.from === 1) done[s.from] = true;
    if (s.to - 1 - s.at === 1) done[s.to - 1] = true;
  }
  return done;
}
