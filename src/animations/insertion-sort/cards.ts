// 정렬 장면들이 함께 쓰는 카드와 셈 (DSA-005). 순수 함수만 둔다.
export interface Card {
  id: string;
  key: number;
  /** 값 대신 보일 이름. 값이 같은 카드를 구별할 때 쓴다 */
  label?: string;
}

/** a 가 b 보다 앞에 와야 하는가 */
export type Before = (a: Card, b: Card) => boolean;
export const smaller: Before = (a, b) => a.key < b.key;

export const cardsOf = (keys: readonly number[], prefix = "c"): Card[] =>
  keys.map((key, i) => ({ id: `${prefix}${i}`, key }));
export const nameOf = (c: Card) => c.label ?? String(c.key);
export const keysOf = (cards: readonly Card[]) => cards.map((c) => c.key);

export interface Insertion {
  /** 끼운 뒤의 줄 */
  line: Card[];
  /** 끼운 자리 */
  at: number;
  /** 견준 카드들. 오른쪽부터 */
  compared: Card[];
  /** 한 칸씩 밀린 카드의 수 */
  shifted: number;
}

/** 앞의 i 장이 정렬되어 있을 때 i 번 카드를 제자리에 끼운다. 오른쪽부터 견주고, 앞에 올 까닭이 없으면 멈춘다 */
export function insertAt(line: readonly Card[], i: number, before: Before = smaller): Insertion {
  const held = line[i];
  const compared: Card[] = [];
  let at = i;
  while (at > 0) {
    const left = line[at - 1];
    compared.push(left);
    if (!before(held, left)) break;
    at--;
  }
  const next = [...line];
  next.splice(i, 1);
  next.splice(at, 0, held);
  return { line: next, at, compared, shifted: i - at };
}

/** 끝까지 끼운다. steps[k] 는 k + 1 번 카드를 끼운 일이다 */
export function insertionSort(line: readonly Card[], before: Before = smaller) {
  const steps: Insertion[] = [];
  let now = [...line];
  for (let i = 1; i < line.length; i++) {
    const step = insertAt(now, i, before);
    steps.push(step);
    now = step.line;
  }
  return {
    line: now,
    steps,
    compares: steps.reduce((a, s) => a + s.compared.length, 0),
    shifts: steps.reduce((a, s) => a + s.shifted, 0),
  };
}

/** 뒤집힌 쌍: 앞에 있는데 더 큰 짝의 수. 삽입 정렬이 카드를 미는 횟수와 같다 */
export function inversions(keys: readonly number[]): number {
  let n = 0;
  for (let i = 0; i < keys.length; i++)
    for (let j = i + 1; j < keys.length; j++) if (keys[i] > keys[j]) n++;
  return n;
}
