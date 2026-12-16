// 동적 계획법 장면의 엔진 (DSA-008). 네 시나리오를 실제로 돌리며 단계를 쌓는다.
// memo: 레슨의 메모 재귀 fib(6). 부르기 하나, 기저 사례 하나, 메모 적중 하나, memo 에 적기 하나가 한 단계다.
// table: 물건 셋, 용량 6 의 0/1 배낭 2차원 표를 칸마다 채우고(물건이 못 드는 앞쪽 칸은 한 번에 내림), 거꾸로 따라간다.
// down, up: 같은 배낭을 1차원 배열 하나로 푼다. down 은 용량을 큰 쪽부터, up 은 작은 쪽부터 돈다(up 은 틀린 답).
// 자바로 치면 재귀 호출 스택과 int[][] 표를 한 줄씩 끊어 찍은 스냅숏 List 다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SCENARIOS = ["memo", "table", "down", "up"] as const;
export type DpScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<DpScenario, string>> = {
  ko: { memo: "피보나치 메모", table: "0/1 배낭 표", down: "1차원 거꾸로", up: "1차원 앞으로" },
  en: { memo: "Fibonacci memo", table: "0/1 knapsack table", down: "1D downward", up: "1D upward" },
};

/** 열 번호 앞 이름: 메모는 n, 배낭은 용량 c (코드의 변수 이름) */
export const COLS_LABEL: Record<DpScenario, string> = { memo: "n", table: "c", down: "c", up: "c" };

/** 메모 시나리오의 n */
export const FIB_N = 6;
/** 배낭 물건 (무게, 값). 실험 Knap 과 같다 */
export const ITEMS: readonly { name: string; wt: number; val: number }[] = [
  { name: "A", wt: 2, val: 8 },
  { name: "B", wt: 3, val: 7 },
  { name: "C", wt: 4, val: 9 },
];
export const CAPACITY = 6;

/** 메모 없는 재귀가 fib(k) 하나에 부르는 수: calls(k) = calls(k - 1) + calls(k - 2) + 1 */
export function naiveCalls(k: number): number {
  return k <= 1 ? 1 : naiveCalls(k - 1) + naiveCalls(k - 2) + 1;
}

// 코드 패널: 재생기 폭(좁으면 380 안팎)에 맞춰 한 줄을 38자 안으로 접었다. 내용은 레슨의 코드와 같다
export const MEMO_CODE: readonly string[] = [
  "static long[] memo = new long[7];",
  "static long fib(int n) {",
  "  if (n <= 1) return n;",
  "  if (memo[n] != 0) return memo[n];",
  "  long r = fib(n - 1) + fib(n - 2);",
  "  memo[n] = r;",
  "  return r;",
  "}",
];
export const TABLE_CODE: readonly string[] = [
  "int[][] dp = new int[n + 1][W + 1];",
  "for (int i = 1; i <= n; i++)",
  "  for (int c = 0; c <= W; c++) {",
  "    dp[i][c] = dp[i - 1][c];",
  "    if (wt[i - 1] <= c)",
  "      dp[i][c] = Math.max(dp[i][c],",
  "        dp[i - 1][c - wt[i - 1]]",
  "          + val[i - 1]);",
  "  }",
  "for (int i = n, c = W; i > 0; i--)",
  "  if (dp[i][c] != dp[i - 1][c]) {",
  "    take(i - 1);",
  "    c -= wt[i - 1];",
  "  }",
];
const oneRowCode = (loop: string): readonly string[] => [
  "int[] dp = new int[W + 1];",
  "for (int i = 0; i < n; i++)",
  `  for (${loop})`,
  "    dp[c] = Math.max(dp[c],",
  "        dp[c - wt[i]] + val[i]);",
];
export const DOWN_CODE = oneRowCode("int c = W; c >= wt[i]; c--");
export const UP_CODE = oneRowCode("int c = wt[i]; c <= W; c++");

export const CODE: Record<DpScenario, readonly string[]> = {
  memo: MEMO_CODE,
  table: TABLE_CODE,
  down: DOWN_CODE,
  up: UP_CODE,
};

/** 코드 패널의 줄 번호 (1부터) */
export const LINES = {
  memo: { start: 2, base: 3, hit: 4, call: 5, store: 6, ret: 7 },
  table: { start: 1, copy: 4, cell: 6, test: 11, take: 12, done: 10 },
  row: { start: 1, update: 4, done: 2 },
} as const;

export type Phase =
  | "start"
  | "call"
  | "base"
  | "hit"
  | "store"
  | "return"
  | "copy"
  | "cell"
  | "take"
  | "skip"
  | "update"
  | "done";

/** [행, 열]. memo 와 1차원은 행이 0 하나다 */
export type Cell = readonly [number, number];

export interface DpState {
  scenario: DpScenario;
  phase: Phase;
  /** 표의 값. 아직 적지 않은 칸은 null. memo 는 한 행 n = 0 ~ 6 (0, 1 은 기저 값), 표는 4 x 7, 1차원은 1 x 7 */
  values: (number | null)[][];
  /** 이번 단계에 적는 칸 */
  current: Cell[];
  /** 이번 단계에 읽는 칸 */
  deps: Cell[];
  /** 거꾸로 따라가며 넣었다고 정한 칸 (표 시나리오) */
  chosen: Cell[];
  /** 1차원: 칸마다 마지막으로 고친 물건 이름, 처음 0 은 null */
  writer: (string | null)[];
  /** 지금 보는 물건 (표와 1차원), 없으면 null */
  item: number | null;
  /** memo: 호출 스택의 n 들 (바닥이 앞) */
  stack: number[];
  /** memo: 부른 수와 메모 적중 수 */
  calls: number;
  hits: number;
  /** 표: 채운 칸 수, 1차원: 고친 칸 수 */
  work: number;
  /** 이번 단계의 셈 두 줄 (두 언어 같음) */
  calc: [string, string];
  /** 1차원 앞으로: 읽은 칸을 이번 물건이 이미 고쳤다 (같은 물건을 두 번 넣음) */
  reused: boolean;
  /** 거꾸로 따라가기에서 정한 물건 이름 (차례대로, 마지막 물건부터) */
  taken: string[];
  /** 끝난 값: memo 는 fib(6), 표는 dp[3][6], 1차원은 dp[6] */
  result: number | null;
}

type Captions = Record<Locale, string>;

/** 숫자를 한국어로 읽을 때 받침이 있으면 첫째 조사, 없으면 둘째 조사 (0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔은 받침) */
export function josa(n: number, withFinal: string, without: string): string {
  const d = Math.abs(n) % 10;
  const final = d === 0 || [1, 3, 6, 7, 8].includes(d);
  return `${n} ${final ? withFinal : without}`;
}

/** fib(k), memo[k] 처럼 숫자로 끝나는 이름 뒤 조사 */
export function nameJosa(name: string, k: number, withFinal: string, without: string): string {
  return `${name} ${josa(k, withFinal, without).split(" ")[1]}`;
}

/** 표 시나리오의 총 칸 수(물건 행 x 용량 열)와 1차원 시나리오의 총 고침 수 */
export const TABLE_CELLS = ITEMS.length * (CAPACITY + 1);
export const ROW_UPDATES = ITEMS.reduce((s, it) => s + (CAPACITY - it.wt + 1), 0);

/** SVG aria-label 과 e2e 가 읽는 한 줄 요약 */
export function stateLine(s: DpState): string {
  const vals = s.values
    .map((r) => r.map((v) => (v === null ? "." : String(v))).join(" "))
    .join(" | ");
  const cells = (cs: Cell[]) => (cs.length ? cs.map(([r, c]) => `${r},${c}`).join(" ") : "-");
  const result = s.result === null ? "-" : String(s.result);
  const head =
    s.scenario === "memo"
      ? `fib(${FIB_N}); ${s.phase}; stack ${s.stack.join(" ") || "-"}; calls ${s.calls} hits ${s.hits}`
      : `knapsack W ${CAPACITY} ${s.scenario}; ${s.phase}; item ${s.item === null ? "-" : ITEMS[s.item].name}; work ${s.work}`;
  return `${head}; values ${vals}; current ${cells(s.current)}; deps ${cells(s.deps)}; result ${result}`;
}

function clone(s: DpState): DpState {
  return {
    ...s,
    values: s.values.map((r) => [...r]),
    current: s.current.map((c) => [c[0], c[1]] as const),
    deps: s.deps.map((c) => [c[0], c[1]] as const),
    chosen: s.chosen.map((c) => [c[0], c[1]] as const),
    writer: [...s.writer],
    stack: [...s.stack],
    calc: [s.calc[0], s.calc[1]],
    taken: [...s.taken],
  };
}

function emptyState(scenario: DpScenario): DpState {
  return {
    scenario,
    phase: "start",
    values: [],
    current: [],
    deps: [],
    chosen: [],
    writer: [],
    item: null,
    stack: [],
    calls: 0,
    hits: 0,
    work: 0,
    calc: ["", ""],
    reused: false,
    taken: [],
    result: null,
  };
}

/** 시나리오를 실제로 돌려 단계를 만든다 */
export function dpFrames(scenario: DpScenario, locale: Locale): Frame<DpState>[] {
  if (scenario === "memo") return memoFrames(locale);
  if (scenario === "table") return tableFrames(locale);
  return rowFrames(scenario, locale);
}

function memoFrames(locale: Locale): Frame<DpState>[] {
  const L = LINES.memo;
  const frames: Frame<DpState>[] = [];
  const s = emptyState("memo");
  // memo 한 행: 0, 1 은 기저 값(메모가 아님), 2 ~ 6 은 비어 있다
  s.values = [Array.from({ length: FIB_N + 1 }, (_, k) => (k <= 1 ? k : null))];
  const memo: number[] = Array.from({ length: FIB_N + 1 }, () => 0);
  const push = (line: number, caption: Captions) => {
    frames.push({ state: clone(s), caption: caption[locale], line });
  };
  const fibName = (k: number) => `fib(${k})`;

  // 레슨의 fib 를 그대로 돌린다. parent 는 부른 쪽 n, second 는 n - 2 쪽 부르기인지
  const fib = (n: number, parent: number | null, second: boolean): number => {
    s.calls += 1;
    s.current = [];
    s.deps = [];
    const expand =
      parent === null ? "" : `fib(${parent}) = fib(${parent - 1}) + fib(${parent - 2})`;
    if (n <= 1) {
      s.phase = "base";
      s.stack.push(n);
      s.deps = [[0, n]];
      s.calc = [expand, `fib(${n}) = ${n} (n <= 1)`];
      const p = parent as number;
      push(L.base, {
        ko: second
          ? `${nameJosa(fibName(p), p, "이", "가")} 두 번째로 ${nameJosa(fibName(n), n, "을", "를")} 부릅니다. 기저 사례라 ${josa(n, "을", "를")} 바로 돌려줍니다. 기저 사례는 메모하지 않습니다.`
          : `${nameJosa(fibName(p), p, "이", "가")} ${nameJosa(fibName(n), n, "을", "를")} 부릅니다. n <= 1 인 기저 사례라 ${josa(n, "을", "를")} 바로 돌려줍니다.`,
        en: second
          ? `fib(${p}) makes its second call, fib(${n}). It is a base case and returns ${n} at once; base cases are not memoized.`
          : `fib(${p}) calls fib(${n}). With n <= 1 it is a base case and returns ${n} at once.`,
      });
      s.stack.pop();
      return n;
    }
    if (memo[n] !== 0) {
      s.phase = "hit";
      s.hits += 1;
      s.stack.push(n);
      s.deps = [[0, n]];
      s.calc = [expand, `memo[${n}] = ${memo[n]} != 0`];
      const p = parent as number;
      const saved = naiveCalls(n) - 1;
      push(L.hit, {
        ko: `${nameJosa(fibName(p), p, "이", "가")} 두 번째로 ${nameJosa(fibName(n), n, "을", "를")} 부릅니다. memo[${n}] = ${josa(memo[n], "이", "가")} 이미 있어 셈하지 않고 바로 돌려줍니다. 메모가 없으면 여기서 ${nameJosa(fibName(n), n, "을", "를")} 처음부터 다시 셈하느라 ${saved}번을 더 부릅니다.`,
        en: `fib(${p}) makes its second call, fib(${n}). memo[${n}] = ${memo[n]} is already there, so it returns at once. Without the memo, recomputing fib(${n}) here would take ${saved} more calls.`,
      });
      s.stack.pop();
      return memo[n];
    }
    s.phase = parent === null ? "start" : "call";
    s.stack.push(n);
    if (parent === null) {
      s.calc = [`fib(${n})`, ""];
      push(L.start, {
        ko: `${nameJosa(fibName(n), n, "을", "를")} 부릅니다. memo 칸은 모두 비어 있습니다. fib(0) 과 fib(1) 은 기저 사례라 바로 돌려주고 메모하지 않으니 흐린 칸으로 둡니다. 아래 줄은 메모 없는 재귀가 fib(k) 하나에 부르는 수입니다.`,
        en: `Call fib(${n}). Every memo cell is empty. fib(0) and fib(1) are base cases that return at once and are not memoized, so they stay as dim cells. The row below is how many calls the plain recursion makes for each fib(k).`,
      });
    } else {
      s.calc = [expand, `memo[${parent}] == 0 -> call fib(${n})`];
      push(L.call, {
        ko: `${nameJosa(`memo[${parent}]`, parent, "이", "가")} 비어 있어 ${nameJosa(fibName(parent), parent, "이", "가")} 먼저 ${nameJosa(fibName(n), n, "을", "를")} 부릅니다. 호출 스택이 ${s.stack.length}단이 됩니다.`,
        en: `memo[${parent}] is empty, so fib(${parent}) first calls fib(${n}). The call stack is now ${s.stack.length} deep.`,
      });
    }
    const a = fib(n - 1, n, false);
    const b = fib(n - 2, n, true);
    const r = a + b;
    memo[n] = r;
    s.values[0][n] = r;
    s.phase = "store";
    s.current = [[0, n]];
    s.deps = [
      [0, n - 1],
      [0, n - 2],
    ];
    s.calc = [`fib(${n}) = fib(${n - 1}) + fib(${n - 2})`, `memo[${n}] = ${a} + ${b} = ${r}`];
    push(L.store, {
      ko: `${nameJosa(fibName(n - 1), n - 1, "과", "와")} ${nameJosa(fibName(n - 2), n - 2, "이", "가")} 돌아와 ${a} + ${b} = ${josa(r, "을", "를")} memo[${n}] 에 적고 돌려줍니다.`,
      en: `fib(${n - 1}) and fib(${n - 2}) have returned: ${a} + ${b} = ${r} goes into memo[${n}] and is returned.`,
    });
    s.stack.pop();
    return r;
  };

  const v = fib(FIB_N, null, false);
  s.phase = "return";
  s.current = [];
  s.deps = [[0, FIB_N]];
  s.result = v;
  s.calc = [`fib(${FIB_N}) = ${v}`, ""];
  push(L.ret, {
    ko: `${nameJosa(fibName(FIB_N), FIB_N, "이", "가")} ${josa(v, "을", "를")} 돌려줍니다. 부른 수는 ${s.calls}번으로 2 x ${FIB_N} - 1 이고, 그 가운데 ${s.hits}번은 메모 적중이었습니다. 메모가 없으면 ${naiveCalls(FIB_N)}번을 부릅니다.`,
    en: `fib(${FIB_N}) returns ${v}. It took ${s.calls} calls, which is 2 x ${FIB_N} - 1, and ${s.hits} of them were memo hits. Without the memo it would take ${naiveCalls(FIB_N)} calls.`,
  });
  return frames;
}

function tableFrames(locale: Locale): Frame<DpState>[] {
  const L = LINES.table;
  const frames: Frame<DpState>[] = [];
  const s = emptyState("table");
  const n = ITEMS.length;
  const W = CAPACITY;
  s.values = Array.from({ length: n + 1 }, (_, i) =>
    Array.from({ length: W + 1 }, () => (i === 0 ? 0 : null)),
  );
  const push = (line: number, caption: Captions) => {
    frames.push({ state: clone(s), caption: caption[locale], line });
  };
  s.current = Array.from({ length: W + 1 }, (_, c) => [0, c] as const);
  s.calc = [`dp[0][c] = 0`, `n = ${n}, W = ${W}`];
  push(L.start, {
    ko: `물건은 A(무게 2, 값 8), B(3, 7), C(4, 9) 셋이고 용량은 ${W} 입니다. dp[i][c] 는 앞의 물건 i 개만 써서 용량 c 안에 담는 가장 큰 값입니다. 물건이 없는 0 행은 모두 0 입니다.`,
    en: `There are three items, A (weight 2, value 8), B (3, 7) and C (4, 9), and the capacity is ${W}. dp[i][c] is the largest value that fits in capacity c using only the first i items. Row 0, with no items, is all 0.`,
  });

  for (let i = 1; i <= n; i++) {
    const it = ITEMS[i - 1];
    s.item = i - 1;
    // 물건이 못 드는 앞쪽 칸 c = 0 ~ wt - 1 은 위 칸을 그대로 내린다 (한 단계)
    s.phase = "copy";
    s.current = [];
    s.deps = [];
    for (let c = 0; c < it.wt; c++) {
      s.values[i][c] = s.values[i - 1][c];
      s.current.push([i, c]);
      s.deps.push([i - 1, c]);
      s.work += 1;
    }
    const copied = s.values[i].slice(0, it.wt).join(", ");
    s.calc = [
      `c < ${it.wt}: dp[${i}][c] = dp[${i - 1}][c]`,
      `dp[${i}][0..${it.wt - 1}] = ${copied}`,
    ];
    push(L.copy, {
      ko: `${i} 행에서는 물건 ${it.name} 까지 쓸 수 있습니다. ${it.name} 는 무게 ${it.wt}, 값 ${josa(it.val, "이라", "라")} 용량 ${it.wt - 1} 이하인 칸에는 들어가지 않으니 위 칸 값을 그대로 내립니다.`,
      en: `Row ${i} may use items up to ${it.name} (weight ${it.wt}, value ${it.val}). ${it.name} does not fit in capacities up to ${it.wt - 1}, so those cells copy the value above.`,
    });
    for (let c = it.wt; c <= W; c++) {
      const skip = s.values[i - 1][c] as number;
      const rest = s.values[i - 1][c - it.wt] as number;
      const take = rest + it.val;
      const v = Math.max(skip, take);
      s.values[i][c] = v;
      s.phase = "cell";
      s.current = [[i, c]];
      s.deps = [
        [i - 1, c],
        [i - 1, c - it.wt],
      ];
      s.work += 1;
      s.calc = [
        `dp[${i}][${c}] = max(dp[${i - 1}][${c}], dp[${i - 1}][${c - it.wt}] + ${it.val})`,
        `= max(${skip}, ${rest} + ${it.val}) = ${v}`,
      ];
      const last = i === n && c === W;
      const tail = {
        ko: last ? ` 표의 오른쪽 아래 dp[${n}][${W}] = ${josa(v, "이", "가")} 답입니다.` : "",
        en: last ? ` The bottom-right cell dp[${n}][${W}] = ${v} is the answer.` : "",
      };
      push(L.cell, {
        ko:
          take > skip
            ? `용량 ${c}: ${it.name} 를 빼면 위 칸 ${skip}, 넣으면 남는 용량 ${c - it.wt} 의 dp[${i - 1}][${c - it.wt}] = ${rest} 에 ${josa(it.val, "을", "를")} 더해 ${take} 입니다. 넣는 쪽 ${josa(take, "을", "를")} 적습니다.${tail.ko}`
            : `용량 ${c}: ${it.name} 를 빼면 위 칸 ${skip}, 넣으면 dp[${i - 1}][${c - it.wt}] = ${rest} 에 ${josa(it.val, "을", "를")} 더해 ${take} 입니다. ${skip > take ? `빼는 쪽 ${josa(skip, "이", "가")} 커서` : "두 값이 같아 빼는 쪽"} ${josa(skip, "을", "를")} 적습니다.${tail.ko}`,
        en:
          take > skip
            ? `Capacity ${c}: without ${it.name} the cell above gives ${skip}; with it, dp[${i - 1}][${c - it.wt}] = ${rest} for the remaining capacity ${c - it.wt} plus ${it.val} gives ${take}. Taking it wins: write ${take}.${tail.en}`
            : `Capacity ${c}: without ${it.name} the cell above gives ${skip}; with it, dp[${i - 1}][${c - it.wt}] = ${rest} plus ${it.val} gives ${take}. ${skip > take ? "Leaving it out wins" : "A tie keeps the value without it"}: write ${skip}.${tail.en}`,
      });
    }
  }

  // 거꾸로 따라가기: 위 칸과 다르면 그 물건을 넣은 것
  let c = W;
  for (let i = n; i > 0; i--) {
    const it = ITEMS[i - 1];
    s.item = i - 1;
    const here = s.values[i][c] as number;
    const above = s.values[i - 1][c] as number;
    s.current = [[i, c]];
    s.deps = [[i - 1, c]];
    if (here !== above) {
      s.phase = "take";
      s.chosen.push([i, c]);
      s.taken.push(it.name);
      const nc = c - it.wt;
      s.calc = [
        `dp[${i}][${c}] = ${here} != dp[${i - 1}][${c}] = ${above}`,
        `take(${it.name}); c = ${c} - ${it.wt} = ${nc}`,
      ];
      push(L.take, {
        ko: `dp[${i}][${c}] = ${josa(here, "이", "가")} 위 칸 ${josa(above, "과", "와")} 다릅니다. ${it.name} 를 넣어야 나온 값이니 ${it.name} 를 고르고, 용량을 ${it.wt} 만큼 덜어 ${i > 1 ? `c = ${nc} 에서 위 행으로 갑니다.` : `c = ${josa(nc, "이", "가")} 되고 따라가기가 끝납니다.`}`,
        en: `dp[${i}][${c}] = ${here} differs from ${above} above it. That value needs ${it.name}, so ${it.name} is taken; subtract its weight ${it.wt}${i > 1 ? ` and continue from c = ${nc} in the row above.` : `, which leaves c = ${nc} and ends the walk.`}`,
      });
      c = nc;
    } else {
      s.phase = "skip";
      s.calc = [`dp[${i}][${c}] = ${here} == dp[${i - 1}][${c}] = ${above}`, `c = ${c}`];
      push(L.test, {
        ko: `dp[${i}][${c}] = ${josa(here, "이", "가")} 위 칸과 같습니다. ${it.name} 없이도 나오는 값이니 ${it.name} 는 넣지 않고 같은 용량 ${c} 에서 위 행으로 갑니다.`,
        en: `dp[${i}][${c}] = ${here} equals the cell above. The value is reachable without ${it.name}, so ${it.name} is left out; continue in the row above at the same capacity ${c}.`,
      });
    }
  }
  s.phase = "done";
  s.item = null;
  s.current = [];
  s.deps = [];
  s.result = s.values[n][W];
  const picked = [...s.taken].reverse();
  const items = picked.map((name) => ITEMS.find((it) => it.name === name)!);
  const wsum = items.map((it) => it.wt).join(" + ");
  const vsum = items.map((it) => it.val).join(" + ");
  const wtot = items.reduce((a, it) => a + it.wt, 0);
  s.calc = [picked.map((p) => `take(${p})`).join(", "), `${wsum} = ${wtot}, ${vsum} = ${s.result}`];
  push(L.done, {
    ko: `${picked
      .map((p) => `${p} 를`)
      .join(" ")
      .replace(
        / 를 /g,
        " 와 ",
      )} 골랐습니다. 무게 ${wsum} = ${wtot}, 값 ${vsum} = ${s.result} 입니다. 값을 무게로 나눈 비율은 A 4, B 약 2.33, C 2.25 입니다. 비율이 큰 순서로 담으면 A, B 를 담은 뒤 C 가 들어가지 않아 15 에 그칩니다.`,
    en: `The items taken are ${picked.join(" and ")}: weight ${wsum} = ${wtot}, value ${vsum} = ${s.result}. Value per weight is 4 for A, about 2.33 for B and 2.25 for C. Packing greedily by that ratio takes A and B, leaves no room for C, and stops at 15.`,
  });
  return frames;
}

function rowFrames(scenario: "down" | "up", locale: Locale): Frame<DpState>[] {
  const L = LINES.row;
  const frames: Frame<DpState>[] = [];
  const s = emptyState(scenario);
  const W = CAPACITY;
  const down = scenario === "down";
  s.values = [Array.from({ length: W + 1 }, () => 0)];
  s.writer = Array.from({ length: W + 1 }, () => null);
  const push = (line: number, caption: Captions) => {
    frames.push({ state: clone(s), caption: caption[locale], line });
  };
  s.current = Array.from({ length: W + 1 }, (_, c) => [0, c] as const);
  s.calc = [`dp = [${s.values[0].join(", ")}]`, ""];
  push(L.start, {
    ko: down
      ? `2차원 표 대신 dp[c] 한 줄을 0 으로 시작해 물건마다 그 자리에서 고쳐 씁니다. 이번에는 용량을 W = ${W} 부터 물건 무게까지 거꾸로 돕니다. 아래 줄은 그 칸을 마지막으로 고친 물건입니다.`
      : `같은 한 줄을 이번에는 용량을 물건 무게부터 W = ${W} 까지 앞으로 돕니다. 코드에서 바뀐 것은 반복 방향뿐입니다. 아래 줄은 그 칸을 마지막으로 고친 물건입니다.`,
    en: down
      ? `Instead of the 2D table, one row dp[c] starts at 0 and is overwritten in place for each item. This time capacity runs downward from W = ${W} to the item's weight. The row below shows which item last wrote each cell.`
      : `The same single row, but now capacity runs upward from the item's weight to W = ${W}. The only change in the code is the loop direction. The row below shows which item last wrote each cell.`,
  });
  ITEMS.forEach((it, i) => {
    s.item = i;
    const cs: number[] = [];
    for (let k = 0; k <= W - it.wt; k++) cs.push(down ? W - k : it.wt + k);
    for (const c of cs) {
      const old = s.values[0][c] as number;
      const from = c - it.wt;
      const rest = s.values[0][from] as number;
      const reused = s.writer[from] === it.name;
      const v = Math.max(old, rest + it.val);
      s.values[0][c] = v;
      if (v !== old) s.writer[c] = it.name;
      s.phase = "update";
      s.current = [[0, c]];
      s.deps = [
        [0, c],
        [0, from],
      ];
      s.reused = reused && v !== old;
      s.work += 1;
      s.calc = [
        `dp[${c}] = max(dp[${c}], dp[${from}] + ${it.val})`,
        `= max(${old}, ${rest} + ${it.val}) = ${v}`,
      ];
      const fromNote = {
        ko:
          s.writer[from] === null
            ? `dp[${from}] = ${josa(rest, "은", "는")} 아직 아무 물건도 쓰지 않은 값입니다.`
            : reused && v !== old
              ? `그런데 dp[${from}] = ${josa(rest, "은", "는")} 방금 ${it.name} 로 고친 값이라 ${it.name} 를 한 번 더 넣은 셈입니다.`
              : reused
                ? `dp[${from}] = ${josa(rest, "은", "는")} 방금 ${it.name} 로 고친 값이지만 넣지 않는 쪽이 커서 다시 넣지 않았습니다.`
                : `dp[${from}] = ${josa(rest, "은", "는")} 앞 물건 ${s.writer[from]} 까지의 값입니다.`,
        en:
          s.writer[from] === null
            ? `dp[${from}] = ${rest} has not been written by any item yet.`
            : reused && v !== old
              ? `But dp[${from}] = ${rest} was just written with ${it.name}, so ${it.name} goes in a second time.`
              : reused
                ? `dp[${from}] = ${rest} was just written with ${it.name}, but leaving it out is larger, so it does not go in again.`
                : `dp[${from}] = ${rest} holds the value for items up to ${s.writer[from]}.`,
      };
      const verdict = {
        ko: v === old ? ` 그대로 ${old} 입니다.` : "",
        en: v === old ? ` It stays ${old}.` : "",
      };
      push(L.update, {
        ko: `${it.name}(무게 ${it.wt}, 값 ${it.val}), 용량 ${c}: max(${old}, ${rest} + ${it.val}) = ${v}.${verdict.ko} ${fromNote.ko}`,
        en: `${it.name} (weight ${it.wt}, value ${it.val}), capacity ${c}: max(${old}, ${rest} + ${it.val}) = ${v}.${verdict.en} ${fromNote.en}`,
      });
    }
  });
  s.phase = "done";
  s.item = null;
  s.current = [];
  s.deps = [[0, W]];
  s.reused = false;
  s.result = s.values[0][W];
  s.calc = [`dp = [${s.values[0].join(", ")}]`, `dp[${W}] = ${s.result}`];
  push(L.done, {
    ko: down
      ? `dp[${W}] = ${josa(s.result as number, "이", "가")} 답입니다. 한 줄 [${s.values[0].join(", ")}] 이 2차원 표의 마지막 행과 같습니다. 큰 용량부터 고치면 dp[c - wt] 가 늘 앞 물건까지의 값이라 물건마다 한 번만 들어갑니다.`
      : `dp[${W}] = ${josa(s.result as number, "이", "가")} 나왔습니다. A 를 세 번(무게 6) 넣은 값이라 0/1 배낭의 답 17 이 아닙니다. 작은 용량부터 고치면 같은 물건을 몇 번이고 넣는 배낭, 곧 개수 제한이 없는 배낭의 답이 됩니다.`,
    en: down
      ? `dp[${W}] = ${s.result} is the answer. The row [${s.values[0].join(", ")}] equals the last row of the 2D table. Updating from the large capacity down means dp[c - wt] always holds the value for the previous items, so each item goes in at most once.`
      : `dp[${W}] = ${s.result}. That is A taken three times (weight 6), not the 0/1 answer 17. Updating from the small capacity up lets the same item go in again and again, which answers the unbounded knapsack instead.`,
  });
  return frames;
}
