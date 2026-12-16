// 정규화 장면의 작은 관계 엔진 (DB-009). 표는 열 이름과 행(글자 값)의 배열이고, 종속은 { x, y } 로 적는다.
// 종속 검사, 닫힘, 후보 키, 정규형 판정, 투영, 자연 조인을 모두 정의 그대로 계산한다. 장면은 이 결과만 그린다.
// 자바로 치면 Relation 은 불변 DTO, 아래 함수들은 상태가 없는 정적 유틸리티 메서드다.

export type Value = string | null;

export interface Relation {
  cols: readonly string[];
  rows: readonly (readonly Value[])[];
}

/** 함수 종속 x -> y. x 의 값이 같으면 y 의 값도 같다 */
export interface Fd {
  x: readonly string[];
  y: readonly string[];
}

export type Level = "1NF" | "2NF" | "3NF" | "BCNF";

const at = (r: Relation, col: string): number => {
  const i = r.cols.indexOf(col);
  if (i < 0) throw new Error(`relation: ${col} 열이 없다`);
  return i;
};

/** 행에서 고른 열들의 값을 이은 열쇠 */
export function keyOf(r: Relation, row: readonly Value[], cols: readonly string[]): string {
  return JSON.stringify(cols.map((c) => row[at(r, c)]));
}

/** 투영: 고른 열만 남기고 같은 행은 하나로 (SELECT DISTINCT). 처음 나온 차례를 지킨다 */
export function project(r: Relation, cols: readonly string[]): Relation {
  const seen = new Set<string>();
  const idx = cols.map((c) => at(r, c));
  const rows: Value[][] = [];
  for (const row of r.rows) {
    const key = keyOf(r, row, cols);
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push(idx.map((i) => row[i]));
  }
  return { cols: [...cols], rows };
}

/** 자연 조인: 이름이 같은 열의 값이 모두 같은 짝 (NULL 은 무엇과도 같지 않다) */
export function naturalJoin(a: Relation, b: Relation): Relation {
  const common = a.cols.filter((c) => b.cols.includes(c));
  const rest = b.cols.filter((c) => !common.includes(c));
  const rows: Value[][] = [];
  for (const p of a.rows)
    for (const q of b.rows)
      if (common.every((c) => p[at(a, c)] !== null && p[at(a, c)] === q[at(b, c)]))
        rows.push([...p, ...rest.map((c) => q[at(b, c)])]);
  return { cols: [...a.cols, ...rest], rows };
}

/** a 의 행 가운데 b 에 없는 행의 자리 (열 차례는 달라도 된다) */
export function missingIn(a: Relation, b: Relation): number[] {
  const have = new Set(b.rows.map((row) => keyOf(b, row, a.cols)));
  return a.rows.flatMap((row, i) => (have.has(keyOf(a, row, a.cols)) ? [] : [i]));
}

export const sameRows = (a: Relation, b: Relation): boolean =>
  missingIn(a, b).length === 0 && missingIn(b, a).length === 0;

export interface FdStep {
  row: number;
  /** 같은 x 값을 처음 본 행. 처음이면 null */
  first: number | null;
  ok: boolean;
}

/** 행을 하나씩 읽으며 x -> y 를 검사한다. 어긴 행에서 멈춘다 (Map.putIfAbsent 와 같은 방법) */
export function checkFd(r: Relation, fd: Fd): FdStep[] {
  const seen = new Map<string, number>();
  const steps: FdStep[] = [];
  for (const [i, row] of r.rows.entries()) {
    const k = keyOf(r, row, fd.x);
    const first = seen.get(k) ?? null;
    if (first === null) seen.set(k, i);
    const ok = first === null || keyOf(r, r.rows[first], fd.y) === keyOf(r, row, fd.y);
    steps.push({ row: i, first, ok });
    if (!ok) break;
  }
  return steps;
}

export const holds = (r: Relation, fd: Fd): boolean => checkFd(r, fd).every((s) => s.ok);

export interface CellRef {
  row: number;
  col: string;
}

/** 사본: 같은 x 를 가진 앞 행에 이미 적힌 y 값. 종속만 알면 채울 수 있는 칸이다 */
export function copies(r: Relation, fds: readonly Fd[]): CellRef[] {
  const out: CellRef[] = [];
  for (const fd of fds) {
    const seen = new Set<string>();
    r.rows.forEach((row, i) => {
      const k = keyOf(r, row, fd.x);
      if (seen.has(k)) for (const col of fd.y) out.push({ row: i, col });
      seen.add(k);
    });
  }
  return out;
}

/** x 값은 같은데 y 값이 여럿인 무리의 모든 행 */
export function conflicts(r: Relation, fd: Fd): number[] {
  const groups = new Map<string, { rows: number[]; ys: Set<string> }>();
  r.rows.forEach((row, i) => {
    const k = keyOf(r, row, fd.x);
    const g = groups.get(k) ?? { rows: [], ys: new Set<string>() };
    g.rows.push(i);
    g.ys.add(keyOf(r, row, fd.y));
    groups.set(k, g);
  });
  return [...groups.values()].filter((g) => g.ys.size > 1).flatMap((g) => g.rows);
}

/** 종속마다 적혀 있던 사실(x 값과 y 값의 짝) 가운데 after 에서 사라진 것 */
export function lostFacts(before: Relation, after: Relation, fds: readonly Fd[]) {
  return fds.flatMap((fd) => {
    const cols = [...fd.x, ...fd.y];
    const old = project(before, cols);
    return missingIn(old, project(after, cols)).map((i) => ({ fd, values: old.rows[i] }));
  });
}

/** 속성 닫힘: attrs 를 알면 종속만으로 알 수 있는 모든 열 */
export function closure(attrs: readonly string[], fds: readonly Fd[]): Set<string> {
  const out = new Set(attrs);
  for (let grew = true; grew;) {
    grew = false;
    for (const fd of fds)
      if (fd.x.every((c) => out.has(c)))
        for (const c of fd.y)
          if (!out.has(c)) {
            out.add(c);
            grew = true;
          }
  }
  return out;
}

/** 비어 있지 않은 모든 부분집합, 작은 것부터 */
export function subsets(cols: readonly string[]): string[][] {
  const out: string[][] = [];
  for (let m = 1; m < 1 << cols.length; m++) out.push(cols.filter((_, i) => m & (1 << i)));
  return out.sort((a, b) => a.length - b.length);
}

const isSuperkey = (x: readonly string[], cols: readonly string[], fds: readonly Fd[]) => {
  const c = closure(x, fds);
  return cols.every((col) => c.has(col));
};

/** 후보 키: 모든 열을 정하는 열 묶음 가운데 더 줄일 수 없는 것 */
export function candidateKeys(cols: readonly string[], fds: readonly Fd[]): string[][] {
  const keys: string[][] = [];
  for (const s of subsets(cols)) {
    if (keys.some((k) => k.every((c) => s.includes(c)))) continue;
    if (isSuperkey(s, cols, fds)) keys.push(s);
  }
  return keys;
}

/** cols 만 남은 표에서도 성립하는 종속 (닫힘으로 구한다) */
export function projectFds(cols: readonly string[], fds: readonly Fd[]): Fd[] {
  return subsets(cols).flatMap((x) => {
    const c = closure(x, fds);
    const y = cols.filter((col) => c.has(col) && !x.includes(col));
    return y.length ? [{ x, y }] : [];
  });
}

/**
 * 표가 만족하는 가장 높은 정규형 (원자 값은 전제한다).
 * 2NF: 키에 들지 않은 열이 후보 키의 일부에만 달려 있지 않다 (Codd 1971)
 * 3NF: 자명하지 않은 x -> a 마다 x 가 슈퍼키이거나 a 가 어떤 후보 키에 든다
 * BCNF: 자명하지 않은 x -> a 마다 x 가 슈퍼키다
 */
export function normalForm(cols: readonly string[], fds: readonly Fd[]): Level {
  const all = projectFds(cols, fds);
  const keys = candidateKeys(cols, all);
  const prime = new Set(keys.flat());
  const bad = all.flatMap((fd) =>
    isSuperkey(fd.x, cols, all) ? [] : fd.y.map((a) => ({ x: fd.x, a })),
  );
  if (bad.length === 0) return "BCNF";
  if (bad.every((b) => prime.has(b.a))) return "3NF";
  const partial = bad.some(
    (b) =>
      !prime.has(b.a) && keys.some((k) => b.x.length < k.length && b.x.every((c) => k.includes(c))),
  );
  return partial ? "1NF" : "2NF";
}

/** 둘로 나눈 표가 언제나 원래대로 합쳐지는가: 공통 열이 어느 한쪽의 모든 열을 정해야 한다 */
export function losslessSplit(
  a: readonly string[],
  b: readonly string[],
  fds: readonly Fd[],
): boolean {
  const common = a.filter((c) => b.includes(c));
  const c = closure(common, fds);
  return a.every((col) => c.has(col)) || b.every((col) => c.has(col));
}

/** 나눈 표 안에서만 검사해도 원래 종속이 모두 지켜지는가 */
export function preservesFds(parts: readonly (readonly string[])[], fds: readonly Fd[]): boolean {
  const local = parts.flatMap((p) => projectFds(p, fds));
  return fds.every((fd) => {
    const c = closure(fd.x, local);
    return fd.y.every((col) => c.has(col));
  });
}

/** 외래 키 검사: child 의 cols 값이 parent 에 없는 행의 자리 */
export function orphans(child: Relation, parent: Relation, cols: readonly string[]): number[] {
  const have = new Set(parent.rows.map((row) => keyOf(parent, row, cols)));
  return child.rows.flatMap((row, i) => (have.has(keyOf(child, row, cols)) ? [] : [i]));
}

/** 조건에 맞는 행의 한 열을 바꾼 새 표와 바뀐 행의 자리 */
export function update(
  r: Relation,
  where: CellWhere,
  set: { col: string; value: Value },
): { relation: Relation; rows: number[] } {
  const w = at(r, where.col);
  const s = at(r, set.col);
  const rows: number[] = [];
  const next = r.rows.map((row, i) => {
    if (row[w] !== where.value) return row;
    rows.push(i);
    return row.map((v, k) => (k === s ? set.value : v));
  });
  return { relation: { cols: r.cols, rows: next }, rows };
}

export interface CellWhere {
  col: string;
  value: Value;
}
