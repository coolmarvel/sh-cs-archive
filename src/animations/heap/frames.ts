// 힙과 우선순위 큐 애니메이션의 프레임 생성기 (DSA-004, CASE-069, CASE-070, CASE-071).
// 0부터 세는 배열 최소 힙: 부모 (k - 1) / 2, 자식 2k + 1, 2k + 2. 레슨의 siftUp, siftDown, heapify 를 그대로
// 돌리며 비교와 바꾸기마다 한 단계를 남긴다. 자바로 치면 int[] a 와 int n 을 가진 MinHeap 이고, 코드 패널의
// 줄 번호가 지금 도는 줄이다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type HeapScenario = "offer" | "poll" | "heapify";

export type HeapEvent =
  | "start"
  | "append"
  | "compare"
  | "swap"
  | "root"
  | "take"
  | "move"
  | "choose"
  | "leaf"
  | "loop"
  | "stay"
  | "end";

export interface HeapState {
  scenario: HeapScenario;
  event: HeapEvent;
  /** 배열 내용 (앞 n 칸이 힙) */
  a: number[];
  n: number;
  /** 배열 칸 수 (빈칸까지) */
  cap: number;
  /** 움직이는 원소의 인덱스 k */
  k: number | null;
  /** 비교하는 상대: siftUp 의 부모 p, siftDown 의 고른 자식 c */
  other: number | null;
  /** siftDown 에서 살펴본 자식들 */
  cands: number[];
  /** heapify 의 바깥 반복 i */
  i: number | null;
  /** poll 이 꺼낸 값 */
  taken: number | null;
}

export const OFFER_INPUT = [1, 3, 2, 7, 4, 5] as const;
export const OFFER_VALUE = 0;
export const POLL_INPUT = [1, 3, 2, 7, 4, 5, 6] as const;
export const HEAPIFY_INPUT = [9, 4, 7, 1, 8, 2, 6] as const;

export const parent = (k: number) => Math.floor((k - 1) / 2);
export const left = (k: number) => 2 * k + 1;

export const OFFER_CODE: readonly string[] = [
  "void offer(int x) {",
  "  a[n] = x;",
  "  siftUp(a, n);",
  "  n++;",
  "}",
  "static void siftUp(int[] a, int k) {",
  "  while (k > 0) {",
  "    int p = (k - 1) / 2;",
  "    if (a[p] <= a[k]) break;",
  "    swap(a, p, k);",
  "    k = p;",
  "  }",
  "}",
];

const SIFT_DOWN: readonly string[] = [
  "static void siftDown(int[] a, int k, int n) {",
  "  while (2 * k + 1 < n) {",
  "    int c = 2 * k + 1;",
  "    if (c + 1 < n && a[c + 1] < a[c]) c++;",
  "    if (a[k] <= a[c]) break;",
  "    swap(a, k, c);",
  "    k = c;",
  "  }",
  "}",
];

export const POLL_CODE: readonly string[] = [
  "int poll() {",
  "  int min = a[0];",
  "  a[0] = a[--n];",
  "  siftDown(a, 0, n);",
  "  return min;",
  "}",
  ...SIFT_DOWN,
];

export const HEAPIFY_CODE: readonly string[] = [
  "static void heapify(int[] a, int n) {",
  "  for (int i = n / 2 - 1; i >= 0; i--)",
  "    siftDown(a, i, n);",
  "}",
  ...SIFT_DOWN,
];

export const CODE: Record<HeapScenario, readonly string[]> = {
  offer: OFFER_CODE,
  poll: POLL_CODE,
  heapify: HEAPIFY_CODE,
};

/** siftDown 의 줄 번호 (코드마다 시작 줄이 다르다) */
const downLines = (start: number) => ({
  loop: start + 1,
  choose: start + 3,
  stay: start + 4,
  swap: start + 5,
});

const list = (a: readonly number[]) => `[${a.join(", ")}]`;

const TEXT = {
  ko: {
    offerStart: (a: readonly number[], x: number) =>
      `최소 힙 ${list(a)}: 부모가 자식보다 작거나 같다. 넣을 값: ${x}`,
    append: (k: number, x: number) =>
      `a[${k}] = ${x}: 맨 끝(인덱스 ${k})에 붙인다. 트리로 보면 마지막 층의 다음 빈자리`,
    compareUp: (k: number, p: number, a: readonly number[]) =>
      a[p] <= a[k]
        ? `부모 인덱스 (${k} - 1) / 2 = ${p}, 값 ${a[p]}. ${a[p]} <= ${a[k]}: 힙 조건을 지켜 멈춘다`
        : `부모 인덱스 (${k} - 1) / 2 = ${p}, 값 ${a[p]}. ${a[p]} > ${a[k]}: 힙 조건이 깨졌다`,
    swapUp: (p: number, k: number) => `부모와 바꾼다: a[${p}] 와 a[${k}]. 이제 k = ${p}`,
    root: (steps: number) =>
      `k = 0: 뿌리에 닿아 멈춘다. 바꾸기 ${steps}번, 트리 높이보다 많이 오르지 않는다`,
    offerEnd: (a: readonly number[]) =>
      `n++. 결과 ${list(a)}: 가장 작은 값이 뿌리에 있고, peek 는 a[0] 만 본다`,
    pollStart: (a: readonly number[]) => `최소 힙 ${list(a)} 에서 가장 작은 값을 꺼낸다`,
    take: (x: number) => `min = a[0] = ${x}: 뿌리가 가장 작다`,
    move: (x: number, n: number) =>
      `마지막 원소를 뿌리로 옮기고 크기를 줄인다: a[0] = ${x}, n = ${n}. 이제 뿌리가 힙 조건을 깰 수 있다`,
    choose: (k: number, cands: number[], c: number, a: readonly number[]) =>
      cands.length === 2
        ? `두 자식 a[${cands[0]}] = ${a[cands[0]]}, a[${cands[1]}] = ${a[cands[1]]} 가운데 작은 쪽: c = ${c}`
        : `자식은 a[${c}] = ${a[c]} 하나: c = ${c} (c + 1 = ${c + 1} 은 n 밖)`,
    swapDown: (k: number, c: number, a: readonly number[]) =>
      `${a[k]} > ${a[c]}: 더 작은 자식과 바꾼다. 이제 k = ${c}`,
    stay: (k: number, c: number, a: readonly number[]) =>
      `${a[k]} <= ${a[c]}: 더 작은 자식보다 작거나 같아 멈춘다`,
    leaf: (k: number, n: number) => `2 * ${k} + 1 = ${2 * k + 1} >= n = ${n}: 자식이 없어 멈춘다`,
    pollEnd: (x: number, a: readonly number[]) =>
      `return ${x}. 결과 ${list(a)}: 다음으로 작은 값이 뿌리에 올라왔다`,
    heapifyStart: (a: readonly number[]) =>
      `힙이 아닌 배열 ${list(a)}. 하나씩 넣는 대신 제자리에서 힙으로 바꾼다`,
    loop: (i: number, n: number, first: boolean) =>
      first
        ? `마지막 부모부터: i = ${n} / 2 - 1 = ${i}. 자식이 없는 인덱스 ${i + 1} ~ ${n - 1}: 잎이라 그대로 힙이다`
        : i === 0
          ? `i = 0: 뿌리. 아래 두 부분 트리는 이미 힙이다`
          : `i = ${i}: 이 원소를 내린다`,
    leafAfter: (k: number) => `인덱스 ${k}: 잎이라 여기서 끝`,
    heapifyEnd: (a: readonly number[], swaps: number) =>
      `결과 ${list(a)}: 힙. 바꾸기 ${swaps}번. 잎이 절반이고 아래층일수록 내려갈 거리가 짧아 전체 O(n)`,
    vars: { taken: "꺼낸 값" },
  },
  en: {
    offerStart: (a: readonly number[], x: number) =>
      `Min-heap ${list(a)}: every parent is less than or equal to its children. Value to insert: ${x}`,
    append: (k: number, x: number) =>
      `a[${k}] = ${x}: append at the end (index ${k}). In the tree it is the next free spot on the last level`,
    compareUp: (k: number, p: number, a: readonly number[]) =>
      a[p] <= a[k]
        ? `Parent index (${k} - 1) / 2 = ${p}, value ${a[p]}. ${a[p]} <= ${a[k]}: the heap property holds, stop`
        : `Parent index (${k} - 1) / 2 = ${p}, value ${a[p]}. ${a[p]} > ${a[k]}: the heap property is broken`,
    swapUp: (p: number, k: number) => `Swap with the parent: a[${p}] and a[${k}]. Now k = ${p}`,
    root: (steps: number) =>
      `k = 0: it reached the root, stop. ${steps} swaps; it never climbs more than the tree's height`,
    offerEnd: (a: readonly number[]) =>
      `n++. Result ${list(a)}: the smallest value is at the root, and peek only looks at a[0]`,
    pollStart: (a: readonly number[]) => `Take the smallest value out of the min-heap ${list(a)}`,
    take: (x: number) => `min = a[0] = ${x}: the root is the smallest`,
    move: (x: number, n: number) =>
      `Move the last element to the root and shrink: a[0] = ${x}, n = ${n}. Now the root may break the heap property`,
    choose: (k: number, cands: number[], c: number, a: readonly number[]) =>
      cands.length === 2
        ? `The smaller of the two children a[${cands[0]}] = ${a[cands[0]]} and a[${cands[1]}] = ${a[cands[1]]}: c = ${c}`
        : `Only one child, a[${c}] = ${a[c]}: c = ${c} (c + 1 = ${c + 1} is outside n)`,
    swapDown: (k: number, c: number, a: readonly number[]) =>
      `${a[k]} > ${a[c]}: swap with the smaller child. Now k = ${c}`,
    stay: (k: number, c: number, a: readonly number[]) =>
      `${a[k]} <= ${a[c]}: not larger than the smaller child, stop`,
    leaf: (k: number, n: number) => `2 * ${k} + 1 = ${2 * k + 1} >= n = ${n}: no children, stop`,
    pollEnd: (x: number, a: readonly number[]) =>
      `return ${x}. Result ${list(a)}: the next smallest value has risen to the root`,
    heapifyStart: (a: readonly number[]) =>
      `An array that is not a heap, ${list(a)}. Instead of inserting one by one, turn it into a heap in place`,
    loop: (i: number, n: number, first: boolean) =>
      first
        ? `Start at the last parent: i = ${n} / 2 - 1 = ${i}. Indexes ${i + 1} to ${n - 1} have no children: as leaves they are already heaps`
        : i === 0
          ? `i = 0: the root. Both subtrees below are already heaps`
          : `i = ${i}: sift this element down`,
    leafAfter: (k: number) => `Index ${k} is a leaf, so this one is done`,
    heapifyEnd: (a: readonly number[], swaps: number) =>
      `Result ${list(a)}: a heap. ${swaps} swaps. Half the nodes are leaves and lower nodes have less distance to sink, so the whole build is O(n)`,
    vars: { taken: "taken" },
  },
} as const;

export const HEAP_TEXT = TEXT;

class Recorder {
  frames: Frame<HeapState>[] = [];
  state: HeapState;
  constructor(scenario: HeapScenario, a: readonly number[], cap: number) {
    this.state = {
      scenario,
      event: "start",
      a: [...a],
      n: a.length,
      cap,
      k: null,
      other: null,
      cands: [],
      i: null,
      taken: null,
    };
  }
  push(patch: Partial<HeapState>, caption: string, line?: number) {
    this.state = { ...this.state, other: null, cands: [], ...patch };
    const s = this.state;
    this.frames.push({ state: { ...s, a: [...s.a], cands: [...s.cands] }, caption, line });
  }
}

const swap = (a: number[], i: number, j: number) => {
  const t = a[i];
  a[i] = a[j];
  a[j] = t;
};

/** 레슨의 siftDown 을 돌리며 단계를 남긴다. 바꾼 횟수를 돌려준다 */
function siftDown(
  r: Recorder,
  t: (typeof TEXT)[Locale],
  start: number,
  k0: number,
  heapifyMode: boolean,
): number {
  const L = downLines(start);
  const a = r.state.a;
  const n = r.state.n;
  let k = k0;
  let swaps = 0;
  while (left(k) < n) {
    let c = left(k);
    const cands = c + 1 < n ? [c, c + 1] : [c];
    if (c + 1 < n && a[c + 1] < a[c]) c++;
    r.push({ event: "choose", k, other: c, cands }, t.choose(k, cands, c, a), L.choose);
    if (a[k] <= a[c]) {
      r.push({ event: "stay", k, other: c }, t.stay(k, c, a), L.stay);
      return swaps;
    }
    const caption = t.swapDown(k, c, a);
    swap(a, k, c);
    swaps++;
    k = c;
    // heapify 는 잎에 닿으면 바꾸기 설명에 "잎이라 끝" 을 붙여 단계를 줄인다
    const leafNow = left(k) >= n;
    r.push(
      { event: "swap", a: [...a], k },
      heapifyMode && leafNow ? `${caption}. ${t.leafAfter(k)}` : caption,
      L.swap,
    );
    if (heapifyMode && leafNow) return swaps;
  }
  r.push({ event: "leaf", k }, t.leaf(k, n), L.loop);
  return swaps;
}

export function heapFrames(scenario: HeapScenario, locale: Locale): Frame<HeapState>[] {
  const t = TEXT[locale];
  if (scenario === "offer") {
    const r = new Recorder(scenario, OFFER_INPUT, OFFER_INPUT.length + 1);
    r.push({}, t.offerStart(OFFER_INPUT, OFFER_VALUE), 1);
    const a = r.state.a;
    let k = a.length;
    a.push(OFFER_VALUE);
    r.push({ event: "append", a: [...a], n: a.length, k }, t.append(k, OFFER_VALUE), 2);
    let swaps = 0;
    while (k > 0) {
      const p = parent(k);
      r.push({ event: "compare", k, other: p }, t.compareUp(k, p, a), 9);
      if (a[p] <= a[k]) break;
      swap(a, p, k);
      swaps++;
      r.push({ event: "swap", a: [...a], k: p }, t.swapUp(p, k), 10);
      k = p;
    }
    if (k === 0) r.push({ event: "root", k: 0 }, t.root(swaps), 7);
    r.push({ event: "end", k: null }, t.offerEnd(a), 4);
    return r.frames;
  }
  if (scenario === "poll") {
    const r = new Recorder(scenario, POLL_INPUT, POLL_INPUT.length);
    r.push({}, t.pollStart(POLL_INPUT), 1);
    const a = r.state.a;
    const min = a[0];
    r.push({ event: "take", k: 0, taken: min }, t.take(min), 2);
    const last = a.pop()!;
    a[0] = last;
    r.push({ event: "move", a: [...a], n: a.length, k: 0 }, t.move(last, a.length), 3);
    siftDown(r, t, 7, 0, false);
    r.push({ event: "end", k: null }, t.pollEnd(min, r.state.a), 5);
    return r.frames;
  }
  const r = new Recorder(scenario, HEAPIFY_INPUT, HEAPIFY_INPUT.length);
  r.push({}, t.heapifyStart(HEAPIFY_INPUT), 1);
  const n = r.state.n;
  let swaps = 0;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    r.push({ event: "loop", i, k: i }, t.loop(i, n, i === Math.floor(n / 2) - 1), 2);
    swaps += siftDown(r, t, 5, i, true);
  }
  r.push({ event: "end", i: null, k: null }, t.heapifyEnd(r.state.a, swaps), 4);
  return r.frames;
}
