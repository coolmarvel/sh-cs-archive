// SQL 조인 애니메이션의 프레임 생성기 (DB-001, CASE-034, CASE-035, CASE-036).
// 조인을 실제로 돌리며 단계마다 스냅샷을 push 한다. 비교는 SQL 의 세 값 논리(참, 거짓, 알 수 없음)를 따른다.
// 자바로 치면 중첩 for 문과 HashMap 코드 사이사이에 "지금 상태를 복사해 리스트에 add" 를 끼워 넣은 것과 같다.
// 코드 패널의 줄 번호는 아래 코드 배열(1부터)과 맞춘다. 코드는 레슨 본문의 자바 코드와 같다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type JoinScenario = "inner" | "left" | "hash";
export type Verdict = "true" | "false" | "unknown";

export const INNER_CODE: readonly string[] = [
  "for (Emp e : employees) {",
  "  for (Dept d : departments) {",
  "    if (e.deptId() != null && e.deptId() == d.id()) {",
  '      out.add(e.name() + " | " + d.name());',
  "    }",
  "  }",
  "}",
];

export const LEFT_CODE: readonly string[] = [
  "for (Emp e : employees) {",
  "  boolean matched = false;",
  "  for (Dept d : departments) {",
  "    if (e.deptId() != null && e.deptId() == d.id()) {",
  '      out.add(e.name() + " | " + d.name());',
  "      matched = true;",
  "    }",
  "  }",
  '  if (!matched) out.add(e.name() + " | NULL");',
  "}",
];

export const HASH_CODE: readonly string[] = [
  "Map<Integer, Dept> byId = new HashMap<>();",
  "for (Dept d : departments) byId.put(d.id(), d);",
  "for (Emp e : employees) {",
  "  if (e.deptId() == null) continue;",
  "  Dept d = byId.get(e.deptId());",
  '  if (d != null) out.add(e.name() + " | " + d.name());',
  "}",
];

export const CODE: Record<JoinScenario, readonly string[]> = {
  inner: INNER_CODE,
  left: LEFT_CODE,
  hash: HASH_CODE,
};

/* ---------- 예시 테이블 (레슨의 예시와 같다) ---------- */

export interface Emp {
  id: number;
  name: string;
  deptId: number | null;
}
export interface Dept {
  id: number;
  name: string;
}

export const EMPLOYEES: readonly Emp[] = [
  { id: 1, name: "Kim", deptId: 10 },
  { id: 2, name: "Lee", deptId: 20 },
  { id: 3, name: "Park", deptId: 10 },
  { id: 4, name: "Choi", deptId: null },
];
export const DEPARTMENTS: readonly Dept[] = [
  { id: 10, name: "Dev" },
  { id: 20, name: "Sales" },
  { id: 30, name: "HR" },
];

/** SQL 의 = : 한쪽이라도 NULL 이면 알 수 없음 */
export function sqlEquals(a: number | null, b: number | null): Verdict {
  if (a === null || b === null) return "unknown";
  return a === b ? "true" : "false";
}

export interface ResultRow {
  e: string;
  d: string | null;
}

export type JoinEvent = "start" | "compare" | "fill" | "put" | "probe" | "skip" | "done";

export interface JoinState {
  scenario: JoinScenario;
  event: JoinEvent;
  /** 바깥(또는 찾아보는) 직원 행 */
  outer: number | null;
  /** 안쪽 부서 행 (중첩 루프), 만들기에서 넣는 부서 행 */
  inner: number | null;
  verdict: Verdict | null;
  /** 해시 표에 들어간 부서 행 번호 (넣은 순서) */
  hashed: number[];
  /** 찾아보기에서 맞은 해시 표 칸 (hashed 의 위치) */
  bucket: number | null;
  result: ResultRow[];
  /** 이번 단계에 결과 행이 붙었나 */
  added: boolean;
  compares: number;
  puts: number;
  probes: number;
}

const TEXT = {
  ko: {
    start: {
      inner:
        "employees 의 행을 하나씩 바깥 루프에 두고, 행마다 departments 를 처음부터 끝까지 훑는다. ON 조건이 참인 짝만 결과에 넣는다",
      left: "INNER JOIN 과 같은 중첩 루프에 하나를 더한다. 바깥 행이 안쪽을 다 훑도록 짝을 못 찾으면, 부서 열을 NULL 로 채워 넣는다",
      hash: "같은 INNER JOIN 을 해시 조인으로. 먼저 오른쪽 표 departments 를 한 번 훑어 id 를 키로 해시 표를 만들고, 그다음 employees 를 한 번 훑으며 찾아본다",
    },
    compare: (e: string, d: string, expr: string, v: Verdict) =>
      v === "true"
        ? `${e} 행과 ${d} 행: ${expr}, 참. 결과에 한 행을 넣는다`
        : v === "false"
          ? `${e} 행과 ${d} 행: ${expr}, 거짓. 다음 부서 행으로`
          : `${e} 행과 ${d} 행: ${expr}, 알 수 없음. 참이 아니니 넣지 않는다`,
    fill: (e: string) =>
      `${e} 행은 짝 없이 안쪽 훑기를 마쳤다. LEFT JOIN 이니 부서 열을 NULL 로 채워 한 행을 넣는다`,
    put: (d: string, key: number) => `만들기: ${d} 행을 키 ${key} 자리에 넣는다`,
    probe: (e: string, key: number, d: string) =>
      `찾아보기: ${e} 행의 키는 ${key}. 해시 표에서 ${d} 행이 바로 나온다. 결과에 한 행을 넣는다`,
    probeMiss: (e: string, key: number) =>
      `찾아보기: ${e} 행의 키는 ${key}. 해시 표에 없다. 넣지 않는다`,
    skip: (e: string) =>
      `찾아보기: ${e} 행의 키는 NULL. NULL 은 어떤 키와도 같지 않으니 찾지 않고 넘어간다`,
    done: {
      inner: (n: number, c: number) =>
        `끝. 비교 ${c}번, 결과 ${n}행. 부서가 없는 Choi 와 아무도 없는 HR 은 결과에 없다`,
      left: (n: number, c: number) =>
        `끝. 비교 ${c}번, 결과 ${n}행. Choi 는 NULL 과 함께 남고, HR 은 오른쪽 표라 여전히 없다`,
      hash: (n: number, puts: number, probes: number) =>
        `끝. 결과는 INNER JOIN 과 같은 ${n}행. 중첩 루프는 비교 12번, 해시 조인은 넣기 ${puts}번과 찾기 ${probes}번(Choi 는 건너뜀)`,
    },
  },
  en: {
    start: {
      inner:
        "Each employees row takes a turn in the outer loop, and for each one departments is scanned from top to bottom. Only pairs where the ON condition is true go into the result",
      left: "The same nested loop as INNER JOIN with one addition: if an outer row scans the whole inner table without a match, it is added with NULLs in the department columns",
      hash: "The same INNER JOIN as a hash join. First the right table, departments, is scanned once to build a hash table keyed by id. Then employees is scanned once, probing the table",
    },
    compare: (e: string, d: string, expr: string, v: Verdict) =>
      v === "true"
        ? `${e} with ${d}: ${expr} is true. One row goes into the result`
        : v === "false"
          ? `${e} with ${d}: ${expr} is false. Next department row`
          : `${e} with ${d}: ${expr} is unknown. Not true, so nothing is added`,
    fill: (e: string) =>
      `${e} finished the inner scan without a match. This is a LEFT JOIN, so a row with NULL department columns is added`,
    put: (d: string, key: number) => `Build: put the ${d} row under key ${key}`,
    probe: (e: string, key: number, d: string) =>
      `Probe: ${e} has key ${key}. The hash table hands back the ${d} row at once. One row goes into the result`,
    probeMiss: (e: string, key: number) =>
      `Probe: ${e} has key ${key}. Not in the hash table. Nothing is added`,
    skip: (e: string) =>
      `Probe: ${e} has a NULL key. NULL equals no key, so there is nothing to look up`,
    done: {
      inner: (n: number, c: number) =>
        `Done. ${c} comparisons, ${n} result rows. Choi, who has no department, and HR, which has nobody, are missing`,
      left: (n: number, c: number) =>
        `Done. ${c} comparisons, ${n} result rows. Choi stays with NULLs; HR is in the right table, so it is still missing`,
      hash: (n: number, puts: number, probes: number) =>
        `Done. The same ${n} rows as INNER JOIN. The nested loop made 12 comparisons; the hash join made ${puts} puts and ${probes} lookups (Choi skipped)`,
    },
  },
} as const;

const show = (v: number | null) => (v === null ? "NULL" : String(v));

export function joinFrames(scenario: JoinScenario, locale: Locale): Frame<JoinState>[] {
  const t = TEXT[locale];
  const frames: Frame<JoinState>[] = [];
  const s: JoinState = {
    scenario,
    event: "start",
    outer: null,
    inner: null,
    verdict: null,
    hashed: [],
    bucket: null,
    result: [],
    added: false,
    compares: 0,
    puts: 0,
    probes: 0,
  };
  const push = (caption: string, line?: number) =>
    frames.push({
      state: { ...s, hashed: [...s.hashed], result: s.result.map((r) => ({ ...r })) },
      caption,
      line,
    });
  const reset = (event: JoinEvent) => {
    s.event = event;
    s.outer = null;
    s.inner = null;
    s.verdict = null;
    s.bucket = null;
    s.added = false;
  };

  push(t.start[scenario], 1);

  if (scenario === "inner" || scenario === "left") {
    const left = scenario === "left";
    for (let i = 0; i < EMPLOYEES.length; i++) {
      const e = EMPLOYEES[i];
      let matched = false;
      for (let j = 0; j < DEPARTMENTS.length; j++) {
        const d = DEPARTMENTS[j];
        reset("compare");
        s.outer = i;
        s.inner = j;
        s.verdict = sqlEquals(e.deptId, d.id);
        s.compares++;
        if (s.verdict === "true") {
          matched = true;
          s.result.push({ e: e.name, d: d.name });
          s.added = true;
        }
        const expr = `${show(e.deptId)} = ${d.id}`;
        const line = s.verdict === "true" ? (left ? 5 : 4) : left ? 4 : 3;
        push(t.compare(e.name, d.name, expr, s.verdict), line);
      }
      if (left && !matched) {
        reset("fill");
        s.outer = i;
        s.result.push({ e: e.name, d: null });
        s.added = true;
        push(t.fill(e.name), 9);
      }
    }
    reset("done");
    push(
      left ? t.done.left(s.result.length, s.compares) : t.done.inner(s.result.length, s.compares),
    );
    return frames;
  }

  // 해시 조인: 만들기(build) 다음 찾아보기(probe)
  for (let j = 0; j < DEPARTMENTS.length; j++) {
    reset("put");
    s.inner = j;
    s.hashed.push(j);
    s.bucket = s.hashed.length - 1;
    s.puts++;
    push(t.put(DEPARTMENTS[j].name, DEPARTMENTS[j].id), 2);
  }
  for (let i = 0; i < EMPLOYEES.length; i++) {
    const e = EMPLOYEES[i];
    reset(e.deptId === null ? "skip" : "probe");
    s.outer = i;
    if (e.deptId === null) {
      push(t.skip(e.name), 4);
      continue;
    }
    s.probes++;
    const k = s.hashed.findIndex((j) => DEPARTMENTS[j].id === e.deptId);
    if (k < 0) {
      push(t.probeMiss(e.name, e.deptId), 5);
      continue;
    }
    s.bucket = k;
    s.verdict = "true";
    const d = DEPARTMENTS[s.hashed[k]];
    s.result.push({ e: e.name, d: d.name });
    s.added = true;
    push(t.probe(e.name, e.deptId, d.name), 6);
  }
  reset("done");
  push(t.done.hash(s.result.length, s.puts, s.probes));
  return frames;
}
