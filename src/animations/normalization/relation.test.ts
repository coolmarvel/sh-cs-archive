// 관계 엔진 검사 (DB-009): 레슨의 예와, 무작위 표와 종속으로 본 성질.
import { describe, expect, it } from "vitest";
import {
  candidateKeys,
  checkFd,
  closure,
  conflicts,
  copies,
  holds,
  losslessSplit,
  missingIn,
  naturalJoin,
  normalForm,
  orphans,
  preservesFds,
  project,
  projectFds,
  sameRows,
  subsets,
  update,
  type Fd,
  type Relation,
} from "./relation";

const SHEET_FDS: Fd[] = [
  { x: ["sku"], y: ["item"] },
  { x: ["order_no"], y: ["buyer"] },
  { x: ["buyer"], y: ["city"] },
  { x: ["order_no", "sku"], y: ["qty", "price"] },
];
const SHEET_COLS = ["order_no", "sku", "item", "buyer", "city", "qty", "price"];

// 되풀이할 수 있는 무작위 수
function rng(seed: number) {
  let s = seed;
  return (n: number) => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return (s >> 8) % n;
  };
}

describe("관계 엔진", () => {
  it("투영은 같은 행을 하나로, 자연 조인은 같은 이름의 열로 짝짓고 NULL 은 짝이 없다", () => {
    const r: Relation = {
      cols: ["a", "b"],
      rows: [
        ["1", "x"],
        ["2", "x"],
        ["1", "x"],
        [null, "y"],
      ],
    };
    expect(project(r, ["b"]).rows).toEqual([["x"], ["y"]]);
    const j = naturalJoin(r, {
      cols: ["a", "c"],
      rows: [
        ["1", "p"],
        [null, "q"],
      ],
    });
    expect(j).toEqual({
      cols: ["a", "b", "c"],
      rows: [
        ["1", "x", "p"],
        ["1", "x", "p"],
      ],
    });
  });

  it("같은 이름의 열이 둘이면 둘 다 같아야 짝이 된다", () => {
    const a: Relation = {
      cols: ["rep", "field"],
      rows: [
        ["Han", "book"],
        ["Seo", "food"],
      ],
    };
    const b: Relation = {
      cols: ["buyer", "field", "rep"],
      rows: [
        ["C1", "book", "Han"],
        ["C2", "food", "Han"],
      ],
    };
    expect(naturalJoin(a, b).rows).toEqual([["Han", "book", "C1"]]);
  });

  it("종속 검사는 어긴 행에서 멈추고, 사본과 모순을 센다", () => {
    const r: Relation = {
      cols: ["k", "v"],
      rows: [
        ["a", "1"],
        ["b", "2"],
        ["a", "1"],
        ["b", "3"],
        ["a", "1"],
      ],
    };
    const fd: Fd = { x: ["k"], y: ["v"] };
    expect(checkFd(r, fd)).toEqual([
      { row: 0, first: null, ok: true },
      { row: 1, first: null, ok: true },
      { row: 2, first: 0, ok: true },
      { row: 3, first: 1, ok: false },
    ]);
    expect(conflicts(r, fd)).toEqual([1, 3]);
    expect(copies(r, [fd]).map((c) => c.row)).toEqual([2, 3, 4]);
    expect(holds(r, fd)).toBe(false);
  });

  it("update 는 맞는 행만 바꾸고 원본을 그대로 둔다", () => {
    const r: Relation = {
      cols: ["k", "v"],
      rows: [
        ["a", "1"],
        ["b", "2"],
      ],
    };
    const u = update(r, { col: "k", value: "b" }, { col: "v", value: "9" });
    expect(u.rows).toEqual([1]);
    expect(u.relation.rows[1]).toEqual(["b", "9"]);
    expect(r.rows[1]).toEqual(["b", "2"]);
  });

  it("주문 장부: 닫힘, 후보 키 하나, 정규형", () => {
    expect([...closure(["order_no"], SHEET_FDS)].sort()).toEqual(["buyer", "city", "order_no"]);
    expect(candidateKeys(SHEET_COLS, SHEET_FDS)).toEqual([["order_no", "sku"]]);
    expect(normalForm(SHEET_COLS, SHEET_FDS)).toBe("1NF");
    expect(normalForm(["order_no", "sku", "buyer", "city", "qty", "price"], SHEET_FDS)).toBe("1NF");
    expect(normalForm(["order_no", "buyer", "city"], SHEET_FDS)).toBe("2NF");
    for (const cols of [
      ["order_no", "sku", "qty", "price"],
      ["sku", "item"],
      ["order_no", "buyer"],
      ["buyer", "city"],
    ])
      expect(normalForm(cols, SHEET_FDS)).toBe("BCNF");
  });

  it("CASE-296: 담당자 표는 3NF 이지만 BCNF 가 아니고, BCNF 로 나누면 종속 하나를 잃는다", () => {
    const cols = ["buyer", "field", "rep"];
    const fds: Fd[] = [
      { x: ["buyer", "field"], y: ["rep"] },
      { x: ["rep"], y: ["field"] },
    ];
    expect(candidateKeys(cols, fds)).toEqual([
      ["buyer", "field"],
      ["buyer", "rep"],
    ]);
    expect(normalForm(cols, fds)).toBe("3NF");
    const parts = [
      ["rep", "field"],
      ["buyer", "rep"],
    ];
    for (const p of parts) expect(normalForm(p, fds)).toBe("BCNF");
    expect(losslessSplit(parts[0], parts[1], fds)).toBe(true);
    expect(preservesFds(parts, fds)).toBe(false);
    // 주문 장부를 넷으로 나누면 잃는 종속이 없다
    expect(
      preservesFds(
        [
          ["order_no", "sku", "qty", "price"],
          ["sku", "item"],
          ["order_no", "buyer"],
          ["buyer", "city"],
        ],
        SHEET_FDS,
      ),
    ).toBe(true);
    expect(
      preservesFds(
        [
          ["order_no", "buyer"],
          ["order_no", "city"],
        ],
        SHEET_FDS,
      ),
    ).toBe(false);
  });

  it("후보 키가 모두 한 열이면 부분 종속이 생길 자리가 없다: 1NF 판정이 나오지 않는다", () => {
    const next = rng(7);
    const cols = ["a", "b", "c", "d", "e"];
    let single = 0;
    for (let t = 0; t < 4000; t++) {
      // a 하나가 나머지를 모두 정하게 두고, 다른 종속은 아무렇게나 더한다
      const fds = [{ x: ["a"], y: ["b", "c", "d", "e"] }, ...randomFds(next, cols)];
      if (!candidateKeys(cols, fds).every((k) => k.length === 1)) continue;
      single++;
      expect(normalForm(cols, fds)).not.toBe("1NF");
    }
    expect(single).toBeGreaterThan(500);
  });

  it("Codd 의 3NF(이행 종속 없음)와 슈퍼키로 적은 3NF 는 무작위 종속 3000벌에서 같은 답을 낸다", () => {
    const next = rng(11);
    const cols = ["a", "b", "c", "d", "e"];
    const seen = new Set<string>();
    for (let t = 0; t < 3000; t++) {
      const fds = randomFds(next, cols);
      const level = normalForm(cols, fds);
      seen.add(level);
      expect(level === "3NF" || level === "BCNF").toBe(codd3nf(cols, fds));
    }
    expect([...seen].sort()).toEqual(["1NF", "2NF", "3NF", "BCNF"]);
  });

  it("나눠서 다시 합치면 원래 행은 늘 들어 있고, 공통 열이 한쪽의 키면 남는 행도 없다", () => {
    const next = rng(23);
    let extra = 0;
    for (let t = 0; t < 3000; t++) {
      const r: Relation = {
        cols: ["a", "b", "c"],
        rows: Array.from({ length: 2 + next(6) }, () => [`${next(3)}`, `${next(3)}`, `${next(3)}`]),
      };
      const j = naturalJoin(project(r, ["a", "b"]), project(r, ["b", "c"]));
      expect(missingIn(r, j)).toEqual([]);
      if (holds(r, { x: ["b"], y: ["c"] }) || holds(r, { x: ["b"], y: ["a"] }))
        expect(sameRows(r, j)).toBe(true);
      else if (!sameRows(r, j)) extra++;
    }
    expect(extra).toBeGreaterThan(300);
  });

  it("외래 키 검사는 부모에 없는 값을 가진 행을 찾는다", () => {
    const child: Relation = {
      cols: ["n", "sku"],
      rows: [
        ["1", "P1"],
        ["2", "P9"],
      ],
    };
    expect(orphans(child, { cols: ["sku", "item"], rows: [["P1", "pen"]] }, ["sku"])).toEqual([1]);
  });
});

function randomFds(next: (n: number) => number, cols: string[]): Fd[] {
  return Array.from({ length: 1 + next(5) }, () => {
    const x = cols.filter(() => next(3) === 0);
    if (x.length === 0) x.push(cols[next(cols.length)]);
    return { x, y: [cols[next(cols.length)]] };
  });
}

/** Codd 1971 의 정의 그대로: 2NF 이고, 키에 들지 않은 열이 어느 후보 키에도 이행 종속하지 않는다 */
function codd3nf(cols: string[], fds: Fd[]): boolean {
  const all = projectFds(cols, fds);
  const keys = candidateKeys(cols, all);
  const prime = new Set(keys.flat());
  const det = (x: string[], y: string[]) => {
    const c = closure(x, all);
    return y.every((a) => c.has(a));
  };
  for (const k of keys)
    for (const c of cols.filter((col) => !prime.has(col))) {
      if (subsets(k).some((s) => s.length < k.length && det(s, [c]))) return false;
      // k -> b, b 는 k 를 정하지 못함, b -> c, c 는 b 에 들지 않음
      for (const b of subsets(cols))
        if (!b.includes(c) && det(k, b) && !det(b, k) && det(b, [c])) return false;
    }
  return true;
}
