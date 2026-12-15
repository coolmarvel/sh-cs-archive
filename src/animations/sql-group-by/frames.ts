// GROUP BY 애니메이션의 프레임 생성기 (DB-002, CASE-047, CASE-048, CASE-049).
// 조인 레슨과 같은 예시 테이블에 salary 열을 더해, 엔진이 무리를 만드는 두 방법(해시 표, 정렬 뒤 차례로)과
// WHERE, HAVING 이 거르는 시점을 단계마다 기록한다. 자바로 치면 HashMap<Integer, Acc> 에 행을 하나씩
// 넣으며 그때그때 상태를 리스트에 add 하는 것과 같다. 코드 패널 줄 번호는 아래 코드 배열(1부터).
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type GroupScenario = "hash" | "having" | "sort";

export interface Emp {
  name: string;
  deptId: number | null;
  salary: number;
}

/** 예시 값 (조인 레슨의 employees + salary) */
export const EMPLOYEES: readonly Emp[] = [
  { name: "Kim", deptId: 10, salary: 300 },
  { name: "Lee", deptId: 20, salary: 200 },
  { name: "Park", deptId: 10, salary: 400 },
  { name: "Choi", deptId: null, salary: 250 },
];

export const WHERE_MIN = 250;
export const HAVING_MIN = 2;

export const HASH_CODE: readonly string[] = [
  "Map<Integer, Acc> groups = new HashMap<>();",
  "for (Emp e : employees) {",
  "  Integer key = e.deptId();",
  "  Acc acc = groups.get(key);",
  "  if (acc == null) {",
  "    acc = new Acc();",
  "    groups.put(key, acc);",
  "  }",
  "  acc.count++;",
  "  acc.sum += e.salary();",
  "}",
  "groups.forEach(this::emit);",
];

export const HAVING_CODE: readonly string[] = [
  "Map<Integer, Acc> groups = new HashMap<>();",
  "for (Emp e : employees) {",
  "  if (e.salary() < 250) continue;",
  "  Acc acc = groups.get(e.deptId());",
  "  if (acc == null) {",
  "    acc = new Acc();",
  "    groups.put(e.deptId(), acc);",
  "  }",
  "  acc.count++;",
  "  acc.sum += e.salary();",
  "}",
  "for (var g : groups.entrySet()) {",
  "  if (g.getValue().count >= 2) emit(g);",
  "}",
];

export const SORT_CODE: readonly string[] = [
  "rows.sort(BY_DEPT_NULLS_FIRST);",
  "Integer cur = null;",
  "Acc acc = null;",
  "for (Emp e : rows) {",
  "  if (acc != null && !Objects.equals(e.deptId(), cur)) {",
  "    emit(cur, acc);",
  "    acc = null;",
  "  }",
  "  if (acc == null) {",
  "    cur = e.deptId();",
  "    acc = new Acc();",
  "  }",
  "  acc.count++;",
  "  acc.sum += e.salary();",
  "}",
  "if (acc != null) emit(cur, acc);",
];

export const CODE: Record<GroupScenario, readonly string[]> = {
  hash: HASH_CODE,
  having: HAVING_CODE,
  sort: SORT_CODE,
};

export interface Group {
  key: number | null;
  count: number;
  sum: number;
  /** HAVING 판정 뒤: 남김 또는 지움 */
  status: "open" | "kept" | "dropped";
}

export type GroupEvent =
  "start" | "sort" | "new" | "add" | "skip" | "emit" | "keep" | "drop" | "done";
/** 오른쪽 아래 판정 칸의 결론 */
export type Verdict = "miss" | "hit" | "true" | "false" | "first" | "change" | "same";

export interface GroupState {
  scenario: GroupScenario;
  event: GroupEvent;
  /** 직원 표에 보이는 행 순서 (EMPLOYEES 번호). 정렬 시나리오에서 바뀐다 */
  order: number[];
  /** 지금 읽는 직원 (EMPLOYEES 번호) */
  current: number | null;
  /** WHERE 에서 걸러진 직원 */
  dropped: number[];
  /** 무리 표(해시 표) 또는 정렬 시나리오의 누적값(많아야 1개) */
  groups: Group[];
  /** 이번 단계에 바뀐 무리 칸 */
  touched: number | null;
  result: Group[];
  /** 이번 단계에 결과에 한 행 더했나 */
  added: boolean;
  expr: string | null;
  verdict: Verdict | null;
}

export const show = (v: number | null) => (v === null ? "NULL" : String(v));

const TEXT = {
  ko: {
    start: {
      hash: "엔진은 직원 표를 위에서부터 한 행씩 읽으며 dept_id 를 키로 해시 표에 무리를 만든다",
      having:
        "WHERE salary >= 250 은 묶기 전에 행을 거르고, HAVING count(*) >= 2 는 묶은 뒤 무리를 거른다",
      sort: "다른 방법: 먼저 dept_id 로 정렬하면 같은 키가 붙어 있어 누적값 하나로 차례로 묶을 수 있다",
    },
    newGroup: (e: Emp) =>
      `${e.name}: 키 ${show(e.deptId)} 은 해시 표에 없다. 새 무리 (1, ${e.salary})`,
    newNull: (e: Emp) =>
      `${e.name}: 키 NULL 도 버리지 않고 무리 하나가 된다. 새 무리 (1, ${e.salary})`,
    addGroup: (e: Emp, g: Group) =>
      `${e.name}: 키 ${show(e.deptId)} 무리가 이미 있다. 더해서 (${g.count}, ${g.sum})`,
    whereTrue: (e: Emp) => `${e.name}: ${e.salary} >= 250 참. 행이 남아 무리로 간다`,
    whereFalse: (e: Emp) =>
      `${e.name}: ${e.salary} >= 250 거짓. 묶기 전에 버려져 20 무리는 생기지도 않는다`,
    keep: (g: Group) =>
      `HAVING: 무리 ${show(g.key)} 의 count 는 ${g.count}, 2 이상이라 남긴다. 결과에 한 행`,
    drop: (g: Group) => `HAVING: 무리 ${show(g.key)} 의 count 는 ${g.count}, 2 보다 작아 지운다`,
    endHaving:
      "끝. 결과 한 행 10 | 2 | 700. WHERE 는 행을, HAVING 은 무리를 거른다. count(*) 는 WHERE 에 쓸 수 없다",
    emit: (g: Group) => `결과에 한 행 더함: (${show(g.key)}, ${g.count}, ${g.sum})`,
    endHash:
      "끝. 무리 셋, 결과 세 행. 결과 순서는 해시 표가 정한다. 순서가 필요하면 ORDER BY 를 쓴다",
    sorted: "정렬: NULL 이 가장 작은 값이라 맨 앞(SQLite). Choi, Kim, Park, Lee 순서가 된다",
    first: (e: Emp) =>
      `${e.name}: 누적값이 비어 있다. 키 ${show(e.deptId)} 무리를 연다 (1, ${e.salary})`,
    change: (e: Emp, prev: Group) =>
      `${e.name}: 키가 바뀌었다(${show(prev.key)} -> ${show(e.deptId)}). 앞 무리를 결과로 내보내고 새 무리를 연다`,
    same: (e: Emp, g: Group) =>
      `${e.name}: 같은 키 ${show(e.deptId)}. 누적값에 더해 (${g.count}, ${g.sum})`,
    endSort:
      "끝. 남은 20 무리를 내보낸다. 결과는 정렬 순서 그대로 NULL, 10, 20. 누적값은 늘 하나뿐이다",
  },
  en: {
    start: {
      hash: "The engine reads the employee table one row at a time and builds groups in a hash table keyed by dept_id",
      having:
        "WHERE salary >= 250 filters rows before grouping; HAVING count(*) >= 2 filters groups after",
      sort: "Another way: sort by dept_id first, so equal keys sit together and one accumulator can group them in turn",
    },
    newGroup: (e: Emp) =>
      `${e.name}: key ${show(e.deptId)} is not in the hash table. New group (1, ${e.salary})`,
    newNull: (e: Emp) =>
      `${e.name}: key NULL is not thrown away; it becomes a group too. New group (1, ${e.salary})`,
    addGroup: (e: Emp, g: Group) =>
      `${e.name}: group ${show(e.deptId)} already exists. Add to it: (${g.count}, ${g.sum})`,
    whereTrue: (e: Emp) =>
      `${e.name}: ${e.salary} >= 250 is true. The row stays and goes to a group`,
    whereFalse: (e: Emp) =>
      `${e.name}: ${e.salary} >= 250 is false. Dropped before grouping, so group 20 is never even created`,
    keep: (g: Group) =>
      `HAVING: group ${show(g.key)} has count ${g.count}, at least 2, so it stays. One result row`,
    drop: (g: Group) =>
      `HAVING: group ${show(g.key)} has count ${g.count}, less than 2, so it is removed`,
    endHaving:
      "Done. One result row, 10 | 2 | 700. WHERE filters rows, HAVING filters groups. count(*) is not allowed in WHERE",
    emit: (g: Group) => `One result row added: (${show(g.key)}, ${g.count}, ${g.sum})`,
    endHash:
      "Done. Three groups, three result rows. The hash table decides the output order; use ORDER BY when order matters",
    sorted:
      "Sort: NULL is the smallest value, so it comes first (SQLite). The order becomes Choi, Kim, Park, Lee",
    first: (e: Emp) =>
      `${e.name}: the accumulator is empty. Open group ${show(e.deptId)} (1, ${e.salary})`,
    change: (e: Emp, prev: Group) =>
      `${e.name}: the key changed (${show(prev.key)} -> ${show(e.deptId)}). Emit the previous group as a result row and open a new one`,
    same: (e: Emp, g: Group) =>
      `${e.name}: same key ${show(e.deptId)}. Add to the accumulator: (${g.count}, ${g.sum})`,
    endSort:
      "Done. Emit the last group, 20. The result keeps the sorted order NULL, 10, 20. There is only ever one accumulator",
  },
} as const;

/** SQLite 처럼 NULL 을 맨 앞에 두는 오름차순 (같은 키는 원래 순서 유지) */
export function sortedOrder(rows: readonly Emp[]): number[] {
  const rank = (v: number | null) => (v === null ? Number.NEGATIVE_INFINITY : v);
  return rows.map((_, i) => i).sort((a, b) => rank(rows[a].deptId) - rank(rows[b].deptId) || a - b);
}

export function groupFrames(scenario: GroupScenario, locale: Locale): Frame<GroupState>[] {
  const t = TEXT[locale];
  const frames: Frame<GroupState>[] = [];
  const s: GroupState = {
    scenario,
    event: "start",
    order: EMPLOYEES.map((_, i) => i),
    current: null,
    dropped: [],
    groups: [],
    touched: null,
    result: [],
    added: false,
    expr: null,
    verdict: null,
  };
  const push = (event: GroupEvent, caption: string, line?: number) => {
    s.event = event;
    frames.push({
      state: {
        ...s,
        order: [...s.order],
        dropped: [...s.dropped],
        groups: s.groups.map((g) => ({ ...g })),
        result: s.result.map((g) => ({ ...g })),
      },
      caption,
      line,
    });
    s.touched = null;
    s.added = false;
    s.expr = null;
    s.verdict = null;
  };

  push("start", t.start[scenario]);

  if (scenario === "sort") {
    s.order = sortedOrder(EMPLOYEES);
    push("sort", t.sorted, 1);
    for (const i of s.order) {
      const e = EMPLOYEES[i];
      s.current = i;
      const acc = s.groups[0];
      if (!acc) {
        s.groups = [{ key: e.deptId, count: 1, sum: e.salary, status: "open" }];
        s.touched = 0;
        s.expr = "acc == null";
        s.verdict = "first";
        push("new", t.first(e), 11);
      } else if (acc.key !== e.deptId) {
        s.result.push({ ...acc });
        s.added = true;
        s.groups = [{ key: e.deptId, count: 1, sum: e.salary, status: "open" }];
        s.touched = 0;
        s.expr = `${show(acc.key)} -> ${show(e.deptId)}`;
        s.verdict = "change";
        push("emit", t.change(e, acc), 6);
      } else {
        acc.count += 1;
        acc.sum += e.salary;
        s.touched = 0;
        s.expr = `${show(acc.key)} -> ${show(e.deptId)}`;
        s.verdict = "same";
        push("add", t.same(e, acc), 14);
      }
    }
    s.current = null;
    s.result.push({ ...s.groups[0] });
    s.groups = [];
    s.added = true;
    push("done", t.endSort, 16);
    return frames;
  }

  // 해시로 묶기 (having 시나리오는 그 앞에 WHERE, 뒤에 HAVING)
  const filter = scenario === "having";
  for (const i of s.order) {
    const e = EMPLOYEES[i];
    s.current = i;
    if (filter && e.salary < WHERE_MIN) {
      s.dropped.push(i);
      s.expr = `${e.salary} >= ${WHERE_MIN}`;
      s.verdict = "false";
      push("skip", t.whereFalse(e), 3);
      continue;
    }
    const k = s.groups.findIndex((g) => g.key === e.deptId);
    if (k < 0) {
      s.groups.push({ key: e.deptId, count: 1, sum: e.salary, status: "open" });
      s.touched = s.groups.length - 1;
      s.expr = filter ? `${e.salary} >= ${WHERE_MIN}` : `get(${show(e.deptId)})`;
      s.verdict = filter ? "true" : "miss";
      push("new", filter ? t.whereTrue(e) : e.deptId === null ? t.newNull(e) : t.newGroup(e), 7);
    } else {
      const g = s.groups[k];
      g.count += 1;
      g.sum += e.salary;
      s.touched = k;
      s.expr = filter ? `${e.salary} >= ${WHERE_MIN}` : `get(${show(e.deptId)})`;
      s.verdict = filter ? "true" : "hit";
      push("add", filter ? t.whereTrue(e) : t.addGroup(e, g), 10);
    }
  }
  s.current = null;

  if (!filter) {
    s.groups.forEach((g, k) => {
      s.result.push({ ...g });
      s.added = true;
      s.touched = k;
      const last = k === s.groups.length - 1;
      push(last ? "done" : "emit", last ? `${t.emit(g)}. ${t.endHash}` : t.emit(g), 12);
    });
    return frames;
  }

  s.groups.forEach((g, k) => {
    s.touched = k;
    s.expr = `count ${g.count} >= ${HAVING_MIN}`;
    if (g.count >= HAVING_MIN) {
      g.status = "kept";
      s.result.push({ ...g });
      s.added = true;
      s.verdict = "true";
      push("keep", t.keep(g), 13);
    } else {
      g.status = "dropped";
      s.verdict = "false";
      push("drop", t.drop(g), 13);
    }
  });
  push("done", t.endHaving);
  return frames;
}
