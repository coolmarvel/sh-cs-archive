// 병합 정렬과 퀵 정렬 장면 (DSA-005). 같은 배열 [5a, 8, 2, 5b, 9, 3] 을 실제로 정렬하며 단계를 쌓는다.
// 병합 정렬은 합치기의 쓰기 한 번마다, 퀵 정렬(Lomuto)은 비교 한 번과 기준 놓기마다, 이미 정렬된 입력은
// 분할 한 번마다 한 단계. 값이 5 인 두 원소는 a, b 이름표로 구별해 안정성을 눈으로 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type SortScenario = "merge" | "quick" | "sorted";

export interface Item {
  v: number;
  tag: "" | "a" | "b";
  /** 움직임 열쇠: 처음 자리 */
  id: number;
}

export interface SortState {
  scenario: SortScenario;
  a: Item[];
  /** 지금 다루는 반 열린 구간 [lo, hi), 병합 정렬은 mid 도 */
  lo: number | null;
  hi: number | null;
  mid: number | null;
  /** 병합 정렬: 보조 배열(지금 합치기의 lo..hi-1 만), 손가락, 이번 합치기가 쓴 칸 */
  aux: (Item | null)[] | null;
  k: number | null;
  i: number | null;
  j: number | null;
  written: number[];
  /** 퀵 정렬: 기준 자리, 제자리가 정해진 칸, 이번 단계에 바꾼 두 칸 */
  pivot: number | null;
  placed: number[];
  swapped: [number, number] | null;
  compares: number;
  depth: number;
  /** 지금 살아 있는 재귀 호출의 구간 [lo, hi), 바깥 호출부터 */
  calls: [number, number][];
  /** 이번 단계의 판단 (장면 아래 줄) */
  note: string;
}

export const INPUT: readonly Item[] = [
  { v: 5, tag: "a", id: 0 },
  { v: 8, tag: "", id: 1 },
  { v: 2, tag: "", id: 2 },
  { v: 5, tag: "b", id: 3 },
  { v: 9, tag: "", id: 4 },
  { v: 3, tag: "", id: 5 },
];
export const SORTED_INPUT: readonly Item[] = [1, 2, 3, 4, 5, 6].map((v, id) => ({
  v,
  tag: "" as const,
  id,
}));

export const itemText = (x: Item) => `${x.v}${x.tag}`;
export const listText = (a: readonly Item[]) => a.map(itemText).join(" ");

// 코드 패널은 재생기 폭(좁으면 380 안팎)에 맞춰 한 줄을 38자 안으로 접었다. 내용은 레슨의 merge, partition 과 같다
export const MERGE_CODE: readonly string[] = [
  "static void merge(int[] a, int[] aux,",
  "    int lo, int mid, int hi) {",
  "  System.arraycopy(a, lo, aux, lo,",
  "      hi - lo);",
  "  int i = lo, j = mid;",
  "  for (int k = lo; k < hi; k++) {",
  "    if (i == mid)",
  "      a[k] = aux[j++];",
  "    else if (j == hi)",
  "      a[k] = aux[i++];",
  "    else if (aux[j] < aux[i])",
  "      a[k] = aux[j++];",
  "    else",
  "      a[k] = aux[i++];",
  "  }",
  "}",
];
export const PARTITION_CODE: readonly string[] = [
  "static int partition(int[] a,",
  "    int lo, int hi) {",
  "  int pivot = a[hi - 1];",
  "  int i = lo;",
  "  for (int j = lo; j < hi - 1; j++) {",
  "    if (a[j] < pivot) {",
  "      swap(a, i, j);",
  "      i++;",
  "    }",
  "  }",
  "  swap(a, i, hi - 1);",
  "  return i;",
  "}",
];
export const CODE: Record<SortScenario, readonly string[]> = {
  merge: MERGE_CODE,
  quick: PARTITION_CODE,
  sorted: PARTITION_CODE,
};
const LINE = { leftEmpty: 8, rightEmpty: 10, right: 12, left: 14, cmp: 6, swap: 7, place: 11 };

type Branch = "leftEmpty" | "rightEmpty" | "right" | "left";

export const SORT_TEXT = {
  ko: {
    range: { merge: "합치기", quick: "분할" },
    compares: (n: number) => `비교 ${n}`,
    depth: (d: number) => `분할 깊이 ${d}`,
    pivot: "기준",
    note: {
      leftEmpty: (x: string) => `왼쪽이 바닥났다: 오른쪽 ${x} 를 쓴다`,
      rightEmpty: (x: string) => `오른쪽이 바닥났다: 왼쪽 ${x} 를 쓴다`,
      right: (r: string, l: string) => `${r} < ${l}: 오른쪽이 작아 오른쪽을 쓴다`,
      left: (r: string, l: string, tie: boolean) =>
        tie ? `${r} 와 ${l} 는 같다: 왼쪽을 쓴다 (안정)` : `${r} < ${l} 가 아니다: 왼쪽을 쓴다`,
      less: (x: string, p: string) => `${x} < ${p}: 작은 무리로 보낸다`,
      notLess: (x: string, p: string) => `${x} < ${p} 가 아니다: 그대로 둔다`,
      place: (p: string, at: number) => `기준 ${p} 를 인덱스 ${at} 에 놓는다`,
    },
    captions: {
      startMerge: (a: string) =>
        `[${a}]: 위에서 아래로 반씩 나누고, 크기 1 에서부터 합치며 올라온다. 값이 5 인 두 원소는 a, b 로 구별한다`,
      write: (k: number, note: string, lo: number, mid: number, hi: number, first: boolean) =>
        `${first ? `merge(${lo}, ${mid}, ${hi}): a[${lo}..${hi - 1}] 를 보조 배열에 옮겨 두고 합친다. ` : ""}a[${k}] 에 쓴다. ${note}`,
      endMerge: (a: string, c: number) =>
        `끝: [${a}], 비교 ${c}번. 같은 5 는 처음 순서대로 5a 가 5b 앞에 있다(안정 정렬)`,
      startQuick: (a: string) =>
        `[${a}]: Lomuto 분할은 구간의 마지막 원소를 기준으로 삼아, 기준보다 작은 원소를 앞쪽 무리로 모은다`,
      compare: (j: number, note: string, lo: number, hi: number, first: boolean, p: string) =>
        `${first ? `partition [${lo}, ${hi}): 기준은 마지막 원소 ${p}. ` : ""}a[${j}] 를 기준과 견준다. ${note}`,
      place: (note: string, left: number, right: number) =>
        `${note}. 왼쪽에는 기준보다 작은 원소 ${left}개, 오른쪽에는 작지 않은 원소 ${right}개. 기준은 이제 제자리`,
      endQuick: (a: string, c: number) =>
        `끝: [${a}], 비교 ${c}번. 마지막 분할의 바꾸기로 5b 가 5a 앞으로 갔다. 퀵 정렬은 안정적이지 않다`,
      startSorted: (a: string) =>
        `이미 정렬된 [${a}]: 마지막 원소가 늘 구간에서 가장 크다. 분할마다 한 단계로 본다`,
      partition: (lo: number, hi: number, p: string, cmp: number, total: number, d: number) =>
        `partition [${lo}, ${hi}): 기준 ${p} 보다 작은 원소가 나머지 ${cmp}개 모두라 기준은 맨 끝 그대로. 비교 ${cmp}번(누계 ${total}), 깊이 ${d}. 떨어져 나가는 것은 기준 하나뿐`,
      endSorted: (c: number, d: number) =>
        `끝: 비교 ${c}번 = 6 x 5 / 2, 분할 깊이 ${d}. 고르게 나뉘었다면 깊이는 log2 6, 약 2.6 이다. 마지막 원소를 기준으로 삼으면 정렬된 입력이 최악`,
    },
  },
  en: {
    range: { merge: "merge", quick: "partition" },
    compares: (n: number) => `compares ${n}`,
    depth: (d: number) => `depth ${d}`,
    pivot: "pivot",
    note: {
      leftEmpty: (x: string) => `left side used up: take ${x} from the right`,
      rightEmpty: (x: string) => `right side used up: take ${x} from the left`,
      right: (r: string, l: string) => `${r} < ${l}: the right one is smaller, take it`,
      left: (r: string, l: string, tie: boolean) =>
        tie
          ? `${r} equals ${l}: take the left one (stable)`
          : `${r} < ${l} is false: take the left one`,
      less: (x: string, p: string) => `${x} < ${p}: move it into the smaller group`,
      notLess: (x: string, p: string) => `${x} < ${p} is false: leave it`,
      place: (p: string, at: number) => `place pivot ${p} at index ${at}`,
    },
    captions: {
      startMerge: (a: string) =>
        `[${a}]: split in halves top-down, then merge back up from size 1. The two elements with value 5 are labelled a and b`,
      write: (k: number, note: string, lo: number, mid: number, hi: number, first: boolean) =>
        `${first ? `merge(${lo}, ${mid}, ${hi}): copy a[${lo}..${hi - 1}] to the auxiliary array, then merge. ` : ""}Write a[${k}]: ${note}`,
      endMerge: (a: string, c: number) =>
        `Done: [${a}] after ${c} compares. The two 5s keep their original order, 5a before 5b (a stable sort)`,
      startQuick: (a: string) =>
        `[${a}]: Lomuto partitioning takes the last element of the range as the pivot and gathers smaller elements at the front`,
      compare: (j: number, note: string, lo: number, hi: number, first: boolean, p: string) =>
        `${first ? `partition [${lo}, ${hi}): the pivot is the last element, ${p}. ` : ""}Compare a[${j}] with the pivot: ${note}`,
      place: (note: string, left: number, right: number) =>
        `${note}. Left of it: ${left} smaller; right of it: ${right} not smaller. The pivot is now in its final place`,
      endQuick: (a: string, c: number) =>
        `Done: [${a}] after ${c} compares. The swap in the last partition moved 5b ahead of 5a: quick sort is not stable`,
      startSorted: (a: string) =>
        `Already sorted [${a}]: the last element is always the largest in its range. One step per partition`,
      partition: (lo: number, hi: number, p: string, cmp: number, total: number, d: number) =>
        `partition [${lo}, ${hi}): all ${cmp} other elements are smaller than pivot ${p}, so it stays at the end. ${cmp} compares (total ${total}), depth ${d}. Only the pivot splits off`,
      endSorted: (c: number, d: number) =>
        `Done: ${c} compares = 6 x 5 / 2, partition depth ${d}. With even splits the depth would be log2 6, about 2.6. With the last element as pivot, sorted input is the worst case`,
    },
  },
} as const;

const blank = (scenario: SortScenario, a: Item[]): SortState => ({
  scenario,
  a,
  lo: null,
  hi: null,
  mid: null,
  aux: null,
  k: null,
  i: null,
  j: null,
  written: [],
  pivot: null,
  placed: [],
  swapped: null,
  compares: 0,
  depth: 0,
  calls: [],
  note: "",
});

/** 병합 정렬 (CASE-084): 시작, 쓰기 16, 끝 = 18단계 */
function mergeFrames(locale: Locale): Frame<SortState>[] {
  const t = SORT_TEXT[locale];
  const a = INPUT.map((x) => ({ ...x }));
  const frames: Frame<SortState>[] = [
    { state: blank("merge", [...a]), caption: t.captions.startMerge(listText(a)) },
  ];
  let compares = 0;
  const calls: [number, number][] = [];
  const merge = (lo: number, mid: number, hi: number) => {
    const aux: (Item | null)[] = a.map((x, idx) => (idx >= lo && idx < hi ? x : null));
    let i = lo;
    let j = mid;
    for (let k = lo; k < hi; k++) {
      let branch: Branch;
      let note: string;
      if (i === mid) {
        branch = "leftEmpty";
        note = t.note.leftEmpty(itemText(aux[j]!));
        a[k] = aux[j++]!;
      } else if (j === hi) {
        branch = "rightEmpty";
        note = t.note.rightEmpty(itemText(aux[i]!));
        a[k] = aux[i++]!;
      } else {
        compares++;
        const r = aux[j]!;
        const l = aux[i]!;
        if (r.v < l.v) {
          branch = "right";
          note = t.note.right(itemText(r), itemText(l));
          a[k] = aux[j++]!;
        } else {
          branch = "left";
          note = t.note.left(itemText(r), itemText(l), r.v === l.v);
          a[k] = aux[i++]!;
        }
      }
      frames.push({
        state: {
          ...blank("merge", [...a]),
          lo,
          hi,
          mid,
          aux,
          k,
          i,
          j,
          written: Array.from({ length: k - lo + 1 }, (_, n) => lo + n),
          compares,
          depth: calls.length,
          calls: calls.map((c) => [...c] as [number, number]),
          note,
        },
        caption: t.captions.write(k, note, lo, mid, hi, k === lo),
        line: LINE[branch],
      });
    }
  };
  const sort = (lo: number, hi: number) => {
    if (hi - lo <= 1) return;
    const mid = (lo + hi) >>> 1;
    calls.push([lo, hi]);
    sort(lo, mid);
    sort(mid, hi);
    merge(lo, mid, hi);
    calls.pop();
  };
  sort(0, a.length);
  frames.push({
    state: { ...blank("merge", [...a]), compares },
    caption: t.captions.endMerge(listText(a), compares),
  });
  return frames;
}

/** 퀵 정렬 (CASE-085, 비교마다) 과 이미 정렬된 입력 (CASE-086, 분할마다) */
function quickFrames(scenario: "quick" | "sorted", locale: Locale): Frame<SortState>[] {
  const t = SORT_TEXT[locale];
  const perCompare = scenario === "quick";
  const a = (perCompare ? INPUT : SORTED_INPUT).map((x) => ({ ...x }));
  const frames: Frame<SortState>[] = [
    {
      state: blank(scenario, [...a]),
      caption: perCompare
        ? t.captions.startQuick(listText(a))
        : t.captions.startSorted(listText(a)),
    },
  ];
  let compares = 0;
  let maxDepth = 0;
  const placed: number[] = [];
  const calls: [number, number][] = [];
  const snapshot = () => calls.map((c) => [...c] as [number, number]);
  const swap = (x: number, y: number) => {
    const tmp = a[x];
    a[x] = a[y];
    a[y] = tmp;
  };
  const partition = (lo: number, hi: number, depth: number) => {
    const pivot = a[hi - 1];
    const p = itemText(pivot);
    let i = lo;
    const before = compares;
    for (let j = lo; j < hi - 1; j++) {
      compares++;
      const less = a[j].v < pivot.v;
      const x = itemText(a[j]);
      let swapped: [number, number] | null = null;
      if (less) {
        if (i !== j) swapped = [i, j];
        swap(i, j);
        i++;
      }
      if (perCompare) {
        const note = less ? t.note.less(x, p) : t.note.notLess(x, p);
        frames.push({
          state: {
            ...blank(scenario, [...a]),
            lo,
            hi,
            pivot: hi - 1,
            i,
            j,
            placed: [...placed],
            swapped,
            compares,
            depth,
            calls: snapshot(),
            note,
          },
          caption: t.captions.compare(j, note, lo, hi, j === lo, p),
          line: less ? LINE.swap : LINE.cmp,
        });
      }
    }
    const swapped: [number, number] | null = i !== hi - 1 ? [i, hi - 1] : null;
    swap(i, hi - 1);
    placed.push(i);
    // 기준 옆에 원소 하나만 남은 쪽은 그 자리에서 이미 제자리다(재귀가 바로 돌아온다)
    if (i - lo === 1) placed.push(lo);
    if (hi - (i + 1) === 1) placed.push(i + 1);
    const note = t.note.place(p, i);
    frames.push({
      state: {
        ...blank(scenario, [...a]),
        lo,
        hi,
        pivot: i,
        i,
        placed: [...placed],
        swapped,
        compares,
        depth,
        calls: snapshot(),
        note,
      },
      caption: perCompare
        ? t.captions.place(note, i - lo, hi - 1 - i)
        : t.captions.partition(lo, hi, p, compares - before, compares, depth),
      line: LINE.place,
    });
    return i;
  };
  const quickSort = (lo: number, hi: number, depth: number) => {
    if (hi - lo <= 1) {
      if (hi - lo === 1 && !placed.includes(lo)) placed.push(lo);
      return;
    }
    maxDepth = Math.max(maxDepth, depth);
    calls.push([lo, hi]);
    const p = partition(lo, hi, depth);
    quickSort(lo, p, depth + 1);
    quickSort(p + 1, hi, depth + 1);
    calls.pop();
  };
  quickSort(0, a.length, 1);
  frames.push({
    state: { ...blank(scenario, [...a]), placed: [...placed], compares, depth: maxDepth },
    caption: perCompare
      ? t.captions.endQuick(listText(a), compares)
      : t.captions.endSorted(compares, maxDepth),
  });
  return frames;
}

export function sortFrames(scenario: SortScenario, locale: Locale): Frame<SortState>[] {
  return scenario === "merge" ? mergeFrames(locale) : quickFrames(scenario, locale);
}
