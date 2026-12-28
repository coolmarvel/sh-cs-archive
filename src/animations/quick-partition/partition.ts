// 기준으로 무리를 가르는 셈 (DSA-005). 퀵 정렬 장면들이 함께 쓴다. 순수 함수만 둔다.
import type { Card } from "../insertion-sort/cards";

const swap = (line: Card[], a: number, b: number) => {
  [line[a], line[b]] = [line[b], line[a]];
};

export interface PartitionStep {
  line: Card[];
  /** 이번에 본 칸 */
  seen: number;
  /** 작은 무리의 끝 (이 칸부터 큰 무리나 아직 안 본 칸) */
  small: number;
  /** 맞바꾼 두 칸. 제자리면 null */
  swapped: [number, number] | null;
}

/** 맨 끝을 기준으로 한쪽에서 훑는다. [from, to) 만 다룬다. 마지막 단계는 기준을 제자리에 놓은 것이다 */
export function partitionLast(cards: readonly Card[], from = 0, to = cards.length) {
  const line = [...cards];
  const pivot = line[to - 1];
  const steps: PartitionStep[] = [];
  let small = from;
  for (let j = from; j < to - 1; j++) {
    if (line[j].key < pivot.key) {
      if (small !== j) swap(line, small, j);
      steps.push({
        line: [...line],
        seen: j,
        small: small + 1,
        swapped: small !== j ? [small, j] : null,
      });
      small++;
    } else steps.push({ line: [...line], seen: j, small, swapped: null });
  }
  const moved = small !== to - 1;
  if (moved) swap(line, small, to - 1);
  return { line, steps, at: small, pivot, compares: to - 1 - from, moved };
}

export interface TwoStep {
  line: Card[];
  /** 왼쪽과 오른쪽에서 멈춘 칸 */
  left: number;
  right: number;
  swapped: boolean;
}

/** 맨 앞을 기준으로 양 끝에서 좁혀 온다. 기준과 같은 값에서도 멈춘다 */
export function partitionTwoEnds(cards: readonly Card[]) {
  const line = [...cards];
  const pivot = line[0];
  const steps: TwoStep[] = [];
  let i = 0;
  let j = line.length;
  for (;;) {
    do i++;
    while (i < line.length && line[i].key < pivot.key);
    do j--;
    while (line[j].key > pivot.key);
    if (i >= j) break;
    swap(line, i, j);
    steps.push({ line: [...line], left: i, right: j, swapped: true });
  }
  swap(line, 0, j);
  return { line, steps, at: j, pivot, stop: { left: i, right: j } };
}

export interface ThreeStep {
  line: Card[];
  /** 이번에 본 카드 */
  card: string;
  /** 같은 무리의 처음 칸, 다음에 볼 칸, 큰 무리의 처음 칸 */
  lt: number;
  next: number;
  gt: number;
}

/** 작은 것, 같은 것, 큰 것의 세 무리로 가른다. 기준은 맨 앞의 값이다 */
export function partitionThree(cards: readonly Card[]) {
  const line = [...cards];
  const pivot = line[0].key;
  const steps: ThreeStep[] = [];
  let lt = 0;
  let i = 1;
  let gt = line.length;
  while (i < gt) {
    const card = line[i];
    if (card.key < pivot) swap(line, lt++, i++);
    else if (card.key > pivot) swap(line, i, --gt);
    else i++;
    steps.push({ line: [...line], card: card.id, lt, next: i, gt });
  }
  return { line, steps, lt, gt };
}
