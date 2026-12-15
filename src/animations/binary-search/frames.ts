// 이진 탐색 장면의 엔진 (DSA-007). 정렬된 15칸 배열에서 Arrays.binarySearch 와 같은 닫힌 구간 탐색과
// 반열린 구간의 lowerBound, upperBound 를 실제로 돌리며 단계를 쌓는다. 가운데 칸을 고르는 것이 한 단계,
// 견주어 lo 나 hi 를 옮기는 것이 한 단계, 반복이 끝나는 것과 값을 돌려주는 것이 한 단계씩이다.
// 자바로 치면 lo, hi, mid 세 int 와 살펴본 칸 수 하나를 가진 while 루프를 한 바퀴씩 끊어 찍은 스냅숏 List 다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SCENARIOS = ["found", "missing", "dup", "lower", "upper"] as const;
export type SearchScenario = (typeof SCENARIOS)[number];
/** search 는 닫힌 구간 [lo, hi] 의 binarySearch, lower 와 upper 는 반열린 구간 [lo, hi) 의 경계 찾기 */
export type SearchKind = "search" | "lower" | "upper";

export const SCENARIO_LABELS: Record<Locale, Record<SearchScenario, string>> = {
  ko: {
    found: "있는 키",
    missing: "없는 키",
    dup: "같은 값 여럿",
    lower: "lowerBound",
    upper: "upperBound",
  },
  en: {
    found: "Present key",
    missing: "Missing key",
    dup: "Repeated value",
    lower: "lowerBound",
    upper: "upperBound",
  },
};

/** 서로 다른 값 15개 (있는 키, 없는 키 시나리오) */
export const DISTINCT: readonly number[] = [
  3, 8, 12, 17, 21, 26, 30, 34, 39, 45, 51, 58, 62, 70, 77,
];
/** 5 가 1 ~ 5 칸에 다섯 번 든 15개 (같은 값 여럿, lowerBound, upperBound 시나리오) */
export const REPEATED: readonly number[] = [2, 5, 5, 5, 5, 5, 8, 9, 11, 14, 17, 20, 23, 26, 29];

export const SCENARIO_SETUP: Record<
  SearchScenario,
  { kind: SearchKind; a: readonly number[]; key: number }
> = {
  found: { kind: "search", a: DISTINCT, key: 62 },
  missing: { kind: "search", a: DISTINCT, key: 40 },
  dup: { kind: "search", a: REPEATED, key: 5 },
  lower: { kind: "lower", a: REPEATED, key: 5 },
  upper: { kind: "upper", a: REPEATED, key: 5 },
};

// 코드 패널은 재생기 폭(좁으면 380 안팎)에 맞춰 한 줄을 38자 안으로 접었다. 내용은 레슨의 binarySearch,
// lowerBound, upperBound 와 같다
export const SEARCH_CODE: readonly string[] = [
  "static int binarySearch(int[] a,",
  "    int key) {",
  "  int lo = 0, hi = a.length - 1;",
  "  while (lo <= hi) {",
  "    int mid = (lo + hi) >>> 1;",
  "    if (a[mid] < key)",
  "      lo = mid + 1;",
  "    else if (a[mid] > key)",
  "      hi = mid - 1;",
  "    else",
  "      return mid;",
  "  }",
  "  return -(lo + 1);",
  "}",
];
const boundCode = (name: string, test: string): readonly string[] => [
  `static int ${name}(int[] a,`,
  "    int key) {",
  "  int lo = 0, hi = a.length;",
  "  while (lo < hi) {",
  "    int mid = (lo + hi) >>> 1;",
  `    if (a[mid] ${test} key)`,
  "      lo = mid + 1;",
  "    else",
  "      hi = mid;",
  "  }",
  "  return lo;",
  "}",
];
export const LOWER_CODE = boundCode("lowerBound", "<");
export const UPPER_CODE = boundCode("upperBound", "<=");

export const CODE: Record<SearchScenario, readonly string[]> = {
  found: SEARCH_CODE,
  missing: SEARCH_CODE,
  dup: SEARCH_CODE,
  lower: LOWER_CODE,
  upper: UPPER_CODE,
};

/** 코드 패널의 줄 번호 (1부터) */
export const LINES = {
  search: { start: 3, test: 4, mid: 5, lo: 7, hi: 9, found: 11, ret: 13 },
  bound: { start: 3, test: 4, mid: 5, lo: 7, hi: 9, ret: 11 },
} as const;

export type Phase = "start" | "mid" | "move" | "found" | "end" | "return";
/** 칸 값과 key 의 관계. 견주어 알았거나, 정렬된 덕에 함께 알게 된 칸만 적는다 */
export type Rel = "lt" | "le" | "eq" | "ge" | "gt";
export const REL_TEXT: Record<Rel, string> = { lt: "<", le: "<=", eq: "=", ge: ">=", gt: ">" };

export interface SearchState {
  scenario: SearchScenario;
  kind: SearchKind;
  a: readonly number[];
  key: number;
  phase: Phase;
  /** search 는 후보 a[lo..hi] (양 끝 포함), lower 와 upper 는 a[lo..hi) (hi 는 빠짐) */
  lo: number;
  hi: number;
  /** 지금 견주는 가운데 칸. start, end, return 에는 없다 */
  mid: number | null;
  /** 칸마다 key 와의 관계 (모르면 null) */
  rel: (Rel | null)[];
  /** 지금까지 살펴본 칸 수 (a[mid] 를 읽은 수) */
  probes: number;
  /** 남은 후보 수의 기록. 처음 15, lo 나 hi 를 옮길 때마다 덧붙인다 */
  left: number[];
  /** 돌려준 값. return 단계(같은 값을 찾은 found 단계 포함)부터 */
  result: number | null;
  /** 넣을 자리나 경계: 없는 키를 돌려줄 때 lo, lowerBound 와 upperBound 를 돌려줄 때 lo */
  boundary: number | null;
  /** 이번 단계에 바뀐 것: lo, hi, mid, probes, left, result, rel<i> */
  changed: string[];
}

type Captions = Record<Locale, string>;

/** 숫자를 한국어로 읽을 때 받침이 있으면 첫째 조사, 없으면 둘째 조사 (0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔, 10 십은 받침) */
export function josa(n: number, withFinal: string, without: string): string {
  const d = Math.abs(n) % 10;
  const final = d === 0 || [1, 3, 6, 7, 8].includes(d);
  return `${n} ${final ? withFinal : without}`;
}

/** 숫자 뒤 "로" 와 "으로": 받침이 ㄹ(1 일, 7 칠, 8 팔)이거나 없으면 로, 다른 받침(0 영, 3 삼, 6 육, 10 십)이면 으로 */
export function ro(n: number): string {
  const d = Math.abs(n) % 10;
  return `${n} ${d === 0 || d === 3 || d === 6 ? "으로" : "로"}`;
}

/** 남은 후보 수: 닫힌 구간은 hi - lo + 1, 반열린 구간은 hi - lo (비면 0) */
export const candidates = (kind: SearchKind, lo: number, hi: number) =>
  Math.max(0, kind === "search" ? hi - lo + 1 : hi - lo);

/** 후보 구간 글자: [8, 14] 또는 [1, 7) */
export const rangeText = (kind: SearchKind, lo: number, hi: number) =>
  kind === "search" ? `[${lo}, ${hi}]` : `[${lo}, ${hi})`;

/** 장면 맨 위 왼쪽: 부른 메서드 */
export function callText(s: Pick<SearchState, "kind" | "key">): string {
  const name =
    s.kind === "search" ? "binarySearch" : s.kind === "lower" ? "lowerBound" : "upperBound";
  return `${name}(a, ${s.key})`;
}

/** 장면 둘째 줄: 이번 단계의 셈이나 견줌 (두 언어 같음) */
export function calcText(s: SearchState): string {
  const closed = s.kind === "search";
  switch (s.phase) {
    case "start":
      return closed ? `lo = 0, hi = a.length - 1 = ${s.hi}` : `lo = 0, hi = a.length = ${s.hi}`;
    case "mid": {
      const [lo, hi] = [s.lo, s.hi];
      return `mid = (${lo} + ${hi}) >>> 1 = ${s.mid}`;
    }
    case "move": {
      const m = s.mid as number;
      const v = s.a[m];
      const movedLo = s.changed.includes("lo");
      const op =
        s.kind === "search"
          ? movedLo
            ? "<"
            : ">"
          : s.kind === "lower"
            ? movedLo
              ? "<"
              : ">="
            : movedLo
              ? "<="
              : ">";
      const move = movedLo ? `lo = ${s.lo}` : `hi = ${s.hi}`;
      return `a[${m}] = ${v} ${op} ${s.key} -> ${move}`;
    }
    case "found":
      return `a[${s.mid}] = ${s.key} == ${s.key} -> return ${s.mid}`;
    case "end":
      return closed ? `lo = ${s.lo} > hi = ${s.hi}` : `lo = hi = ${s.lo}`;
    case "return":
      return closed ? `return -(${s.lo} + 1) = ${s.result}` : `return lo = ${s.result}`;
  }
}

const relString = (rel: readonly (Rel | null)[]) =>
  rel.map((r) => (r === null ? "." : REL_TEXT[r])).join(" ");

/** SVG aria-label 과 e2e 가 읽는 한 줄 요약 */
export function stateLine(s: SearchState): string {
  const mid = s.mid === null ? "-" : String(s.mid);
  const result = s.result === null ? "-" : String(s.result);
  return `${callText(s)}; ${s.phase}; lo ${s.lo} hi ${s.hi} mid ${mid}; probes ${s.probes}; left ${s.left.join(",")}; rel ${relString(s.rel)}; result ${result}`;
}

/** 이 시나리오가 다루는 값이 배열에서 처음과 마지막으로 나오는 칸 (같은 값 여럿 설명용) */
function runOf(a: readonly number[], key: number): [number, number] | null {
  const first = a.indexOf(key);
  if (first < 0) return null;
  return [first, a.lastIndexOf(key)];
}

/** 시나리오를 실제로 돌려 단계를 만든다 */
export function searchFrames(scenario: SearchScenario, locale: Locale): Frame<SearchState>[] {
  const { kind, a, key } = SCENARIO_SETUP[scenario];
  const n = a.length;
  const closed = kind === "search";
  const L = closed ? LINES.search : LINES.bound;
  const frames: Frame<SearchState>[] = [];
  const s: SearchState = {
    scenario,
    kind,
    a,
    key,
    phase: "start",
    lo: 0,
    hi: closed ? n - 1 : n,
    mid: null,
    rel: Array.from({ length: n }, () => null),
    probes: 0,
    left: [n],
    result: null,
    boundary: null,
    changed: ["lo", "hi", "left"],
  };
  const push = (line: number, caption: Captions) => {
    frames.push({
      state: { ...s, rel: [...s.rel], left: [...s.left], changed: [...s.changed] },
      caption: caption[locale],
      line,
    });
  };
  const goal =
    kind === "search"
      ? { ko: `${josa(key, "을", "를")} 찾습니다`, en: `Look for ${key}` }
      : kind === "lower"
        ? {
            ko: `처음으로 a[i] >= ${key} 인 i 를 찾습니다`,
            en: `Find the first i with a[i] >= ${key}`,
          }
        : {
            ko: `처음으로 a[i] > ${key} 인 i 를 찾습니다`,
            en: `Find the first i with a[i] > ${key}`,
          };
  push(
    L.start,
    closed
      ? {
          ko: `오름차순으로 정렬된 15칸에서 ${goal.ko}. 후보는 a[lo..hi], 처음에는 배열 전체 a[0..14] 입니다.`,
          en: `${goal.en} in a sorted array of 15. The candidates are a[lo..hi], at first the whole array a[0..14].`,
        }
      : {
          ko: `${goal.ko}. 후보는 반열린 구간 [lo, hi) 이고 hi = 15 는 배열 끝 다음 자리라 칸이 아닙니다.`,
          en: `${goal.en}. The candidates are the half-open range [lo, hi), and hi = 15 is the slot just past the end, not a cell.`,
        },
  );

  // 루프: 자바의 while 과 같은 조건
  const leftKo = (c: number) => (c === 0 ? "남은 후보가 없습니다." : `남은 후보는 ${c}칸입니다.`);
  const leftEn = (c: number) =>
    c === 0 ? "No candidates left." : `${c} candidate${c === 1 ? "" : "s"} left.`;
  while (closed ? s.lo <= s.hi : s.lo < s.hi) {
    const mid = (s.lo + s.hi) >>> 1;
    s.mid = mid;
    s.phase = "mid";
    s.probes += 1;
    s.changed = ["mid", "probes"];
    const count = candidates(kind, s.lo, s.hi);
    const midCalc = `mid = (${s.lo} + ${s.hi}) >>> 1 = ${mid}`;
    push(
      L.mid,
      count === 1
        ? {
            ko: `후보가 a[${mid}] 한 칸만 남았습니다. ${midCalc.slice(0, -String(mid).length)}${josa(mid, "을", "를")} 봅니다.`,
            en: `Only a[${mid}] is left: ${midCalc}.`,
          }
        : {
            ko: `후보 ${rangeText(kind, s.lo, s.hi)} 의 ${count}칸에서 가운데 칸 ${midCalc.slice(0, -String(mid).length)}${josa(mid, "을", "를")} 봅니다.`,
            en: `Of the ${count} candidates in ${rangeText(kind, s.lo, s.hi)}, look at the middle cell ${midCalc}.`,
          },
    );
    const v = a[mid];
    if (closed && v === key) {
      s.phase = "found";
      s.rel[mid] = "eq";
      s.result = mid;
      s.changed = ["result", `rel${mid}`];
      const run = runOf(a, key) as [number, number];
      const many = run[1] > run[0];
      push(LINES.search.found, {
        ko: many
          ? `a[${mid}] = ${josa(v, "이", "가")} 찾는 값과 같아 ${josa(mid, "을", "를")} 돌려줍니다. ${josa(key, "은", "는")} ${run[0]} ~ ${run[1]} 칸에 있지만 먼저 만난 칸이 답이 됩니다. 첫 칸이 필요하면 lowerBound 를 씁니다.`
          : `a[${mid}] = ${josa(v, "이", "가")} 찾는 값과 같아 ${josa(mid, "을", "를")} 돌려줍니다. 15칸에서 ${s.probes}칸만 보았습니다.`,
        en: many
          ? `a[${mid}] = ${v} equals the key, so return ${mid}. ${key} sits in cells ${run[0]} to ${run[1]}, but the first one the search meets is the answer. Use lowerBound for the first cell.`
          : `a[${mid}] = ${v} equals the key, so return ${mid}. It looked at only ${s.probes} of the 15 cells.`,
      });
      return frames;
    }
    const goRight = kind === "upper" ? v <= key : v < key;
    s.phase = "move";
    s.changed = [];
    if (goRight) {
      const rel: Rel = kind === "upper" ? "le" : "lt";
      for (let i = s.lo; i <= mid; i++) {
        if (s.rel[i] === null) {
          s.rel[i] = rel;
          s.changed.push(`rel${i}`);
        }
      }
      const oldLo = s.lo;
      s.lo = mid + 1;
      const c = candidates(kind, s.lo, s.hi);
      s.left.push(c);
      s.changed.push("lo", "left");
      const cmp =
        kind === "upper"
          ? {
              ko: `${key} 이하입니다`,
              all: `${key} 이하라서`,
              one: `${key} 이하라서`,
              en: `at most ${key}`,
            }
          : {
              ko: `${key} 보다 작습니다`,
              all: `${key} 보다 작아서`,
              one: `${key} 보다 작아서`,
              en: `less than ${key}`,
            };
      const set = `lo = ${mid} + 1 = ${s.lo}`;
      push(
        L.lo,
        oldLo === mid
          ? {
              ko: `a[${mid}] = ${josa(v, "은", "는")} ${cmp.one} 버리고, ${set} 입니다. ${leftKo(c)}`,
              en: `a[${mid}] = ${v} is ${cmp.en}: drop it and set ${set}. ${leftEn(c)}`,
            }
          : {
              ko: `a[${mid}] = ${josa(v, "은", "는")} ${cmp.ko}. 정렬되어 있으니 a[${oldLo}..${mid}] 의 값은 모두 ${cmp.all} 버리고, ${set} 입니다. ${leftKo(c)}`,
              en: `a[${mid}] = ${v} is ${cmp.en}. The array is sorted, so a[${oldLo}..${mid}] are all ${cmp.en}: drop them and set ${set}. ${leftEn(c)}`,
            },
      );
    } else {
      const rel: Rel = kind === "lower" ? "ge" : "gt";
      const last = closed ? s.hi : s.hi - 1;
      for (let i = mid; i <= last; i++) {
        if (s.rel[i] === null) {
          s.rel[i] = rel;
          s.changed.push(`rel${i}`);
        }
      }
      const oldHi = s.hi;
      s.hi = closed ? mid - 1 : mid;
      const c = candidates(kind, s.lo, s.hi);
      s.left.push(c);
      s.changed.push("hi", "left");
      if (closed) {
        const set = `hi = ${mid} - 1 = ${s.hi}`;
        push(
          L.hi,
          mid === oldHi
            ? {
                ko: `a[${mid}] = ${josa(v, "은", "는")} ${key} 보다 커서 버리고, ${set} 입니다. ${leftKo(c)}`,
                en: `a[${mid}] = ${v} is greater than ${key}: drop it and set ${set}. ${leftEn(c)}`,
              }
            : {
                ko: `a[${mid}] = ${josa(v, "은", "는")} ${key} 보다 큽니다. 정렬되어 있으니 a[${mid}..${oldHi}] 의 값은 모두 ${key} 보다 커서 버리고, ${set} 입니다. ${leftKo(c)}`,
                en: `a[${mid}] = ${v} is greater than ${key}. The array is sorted, so a[${mid}..${oldHi}] are all greater than ${key}: drop them and set ${set}. ${leftEn(c)}`,
              },
        );
      } else {
        const cmp =
          kind === "lower"
            ? { ko: `${key} 이상입니다`, all: `${key} 이상으로`, en: `at least ${key}` }
            : { ko: `${key} 보다 큽니다`, all: `${key} 보다 큰 값으로`, en: `greater than ${key}` };
        const keep = {
          ko: `hi = ${ro(mid)} 줄입니다. 답이 ${mid} 자리일 수도 있지만 hi 가 그 자리를 가리켜 잃지 않습니다.`,
          en: `Shrink with hi = ${mid}. The answer may be ${mid} itself, but hi keeps pointing at it, so it is not lost.`,
        };
        push(
          L.hi,
          mid === oldHi - 1
            ? {
                ko: `a[${mid}] = ${josa(v, "은", "는")} ${cmp.ko}. ${keep.ko} ${leftKo(c)}`,
                en: `a[${mid}] = ${v} is ${cmp.en}. ${keep.en} ${leftEn(c)}`,
              }
            : {
                ko: `a[${mid}] = ${josa(v, "은", "는")} ${cmp.ko}. a[${mid}..${oldHi}) 의 값은 모두 ${cmp.all} 정해졌으니 ${keep.ko} ${leftKo(c)}`,
                en: `a[${mid}] = ${v} is ${cmp.en}, so everything in a[${mid}..${oldHi}) is ${cmp.en}. ${keep.en} ${leftEn(c)}`,
              },
        );
      }
    }
  }

  // 반복이 끝남: 후보가 비었다
  s.phase = "end";
  s.mid = null;
  s.changed = [];
  push(
    L.test,
    closed
      ? {
          ko: `lo = ${josa(s.lo, "이", "가")} hi = ${s.hi} 보다 커져 후보가 비었고 반복이 끝납니다. ${josa(key, "은", "는")} 배열에 없습니다. 끝까지 지킨 불변식 덕에 lo 왼쪽은 모두 ${key} 보다 작고, lo 부터는 모두 큽니다.`,
          en: `lo = ${s.lo} has passed hi = ${s.hi}: no candidates are left and the loop ends. ${key} is not in the array. Thanks to the invariant, everything left of lo is less than ${key} and everything from lo on is greater.`,
        }
      : {
          ko:
            kind === "lower"
              ? `lo 와 hi 가 ${s.lo} 에서 만나 후보가 비었고 반복이 끝납니다. 왼쪽 a[0..${s.lo}) 의 값은 모두 ${key} 보다 작고, 오른쪽 a[${s.lo}..15) 의 값은 모두 ${key} 이상입니다.`
              : `lo 와 hi 가 ${s.lo} 에서 만나 후보가 비었고 반복이 끝납니다. 왼쪽 a[0..${s.lo}) 의 값은 모두 ${key} 이하이고, 오른쪽 a[${s.lo}..15) 의 값은 모두 ${key} 보다 큽니다.`,
          en:
            kind === "lower"
              ? `lo and hi meet at ${s.lo}: no candidates are left and the loop ends. Everything in a[0..${s.lo}) is less than ${key}, and everything in a[${s.lo}..15) is at least ${key}.`
              : `lo and hi meet at ${s.lo}: no candidates are left and the loop ends. Everything in a[0..${s.lo}) is at most ${key}, and everything in a[${s.lo}..15) is greater than ${key}.`,
        },
  );

  s.phase = "return";
  s.boundary = s.lo;
  s.changed = ["result"];
  if (closed) {
    s.result = -(s.lo + 1);
    push(L.ret, {
      ko: `-(lo + 1) = ${josa(s.result, "을", "를")} 돌려줍니다. 부른 쪽은 -(${s.result}) - 1 = ${ro(s.lo)} 넣을 자리를 되살립니다. ${josa(a[s.lo - 1], "과", "와")} ${a[s.lo]} 사이, ${s.lo}번 칸입니다. 1 을 더 빼는 까닭은 넣을 자리가 0 일 때도 음수를 돌려주기 위해서입니다.`,
      en: `Return -(lo + 1) = ${s.result}. The caller recovers the insertion point as -(${s.result}) - 1 = ${s.lo}: cell ${s.lo}, between ${a[s.lo - 1]} and ${a[s.lo]}. The extra 1 keeps the result negative even when the insertion point is 0.`,
    });
  } else {
    s.result = s.lo;
    let lower = 0;
    while (lower < n && a[lower] < key) lower++;
    const search = (() => {
      let lo = 0;
      let hi = n - 1;
      while (lo <= hi) {
        const m = (lo + hi) >>> 1;
        if (a[m] < key) lo = m + 1;
        else if (a[m] > key) hi = m - 1;
        else return m;
      }
      return -(lo + 1);
    })();
    push(L.ret, {
      ko:
        kind === "lower"
          ? `${josa(s.lo, "을", "를")} 돌려줍니다. a[${s.lo}] = ${josa(a[s.lo], "이", "가")} 처음 나오는 ${key} 입니다. 같은 배열에서 binarySearch 는 ${josa(search, "을", "를")} 돌려주었습니다. lowerBound 는 같은 값을 만나도 멈추지 않고 후보가 빌 때까지 줄여 15칸에서 ${s.probes}칸을 보았습니다.`
          : `${josa(s.lo, "을", "를")} 돌려줍니다. ${key} 보다 큰 첫 값은 a[${s.lo}] = ${a[s.lo]} 입니다. lowerBound 가 ${josa(lower, "이었으니", "였으니")} ${josa(key, "은", "는")} ${s.lo} - ${lower} = ${s.lo - lower}개 있습니다.`,
      en:
        kind === "lower"
          ? `Return ${s.lo}. a[${s.lo}] = ${a[s.lo]} is the first ${key}; on the same array binarySearch returned ${search}. lowerBound does not stop at an equal value but narrows until no candidates remain, looking at ${s.probes} of the 15 cells.`
          : `Return ${s.lo}. The first value greater than ${key} is a[${s.lo}] = ${a[s.lo]}. lowerBound was ${lower}, so there are ${s.lo} - ${lower} = ${s.lo - lower} copies of ${key}.`,
    });
  }
  return frames;
}
