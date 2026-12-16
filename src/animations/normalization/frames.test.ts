// 정규화 장면 검사 (DB-009, CASE-290 ~ CASE-297). 줄 수와 값은 PostgreSQL 19.0 에서 같은 표로 실행한 결과와 같다.
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import {
  FDS,
  ORDERS,
  SCENARIOS,
  SHEET,
  normFrames,
  stateLine,
  type Mark,
  type NormState,
  type Scenario,
  type TableView,
} from "./frames";
import { candidateKeys, copies, losslessSplit, normalForm, preservesFds } from "./relation";

const states = (sc: Scenario) => normFrames(sc, "ko").map((f) => f.state);
const at = (sc: Scenario, stage: string): NormState => {
  const s = states(sc).find((x) => x.stage === stage);
  if (!s) throw new Error(stage);
  return s;
};
const table = (s: NormState, name: string): TableView => {
  const t = s.tables.find((x) => x.name === name);
  if (!t) throw new Error(name);
  return t;
};
/** 표시가 붙은 칸을 "열@줄" 로. 떠난 열은 뺀다 */
const marked = (t: TableView, mark: Mark) =>
  t.marks.flatMap((row, i) =>
    row.flatMap((m, k) =>
      m === mark && !t.moved.includes(t.cols[k]) ? [`${t.cols[k]}@${i + 1}`] : [],
    ),
  );
const forms = (s: NormState) => Object.fromEntries(s.tables.map((t) => [t.name, t.level]));

describe("정규화 장면", () => {
  it("CASE-299: 단계 수, 두 언어의 상태가 같고 상태 줄은 단계마다 다르며, 설명의 글자 규칙을 지킨다", () => {
    expect(SCENARIOS.map((sc) => normFrames(sc, "ko").length)).toEqual([8, 9, 10, 9]);
    for (const sc of SCENARIOS) {
      const [ko, en] = LOCALES.map((l) => normFrames(sc, l));
      expect(en.map((f) => stateLine(f.state))).toEqual(ko.map((f) => stateLine(f.state)));
      expect(new Set(ko.map((f) => stateLine(f.state))).size).toBe(ko.length);
      for (const f of en) expect(f.caption).not.toMatch(/[ㄱ-힝]/);
      for (const f of ko) {
        expect(f.caption).toMatch(/니다\.$/);
        expect(f.caption.length).toBeLessThanOrEqual(140);
        expect(stateLine(f.state)).not.toMatch(/[ㄱ-힝]/);
        expect(f.caption).not.toMatch(/[)\]][은는이가을를에의와과도로]/);
      }
    }
  });

  it("모든 표에서 표시의 줄과 칸 수가 값과 같다", () => {
    for (const sc of SCENARIOS)
      for (const s of states(sc))
        for (const t of s.tables) {
          expect(t.marks.length).toBe(t.rows.length);
          t.rows.forEach((row, i) => {
            expect(row.length).toBe(t.cols.length);
            expect(t.marks[i].length).toBe(t.cols.length);
          });
        }
  });

  it("CASE-290: 사본은 item 2, buyer 2, city 3. 주문 1003 만 고치면 2칸이 바뀌고 C1 네 줄이 모순이 된다", () => {
    const count = (col: string) => copies(SHEET, FDS).filter((c) => c.col === col).length;
    expect([count("item"), count("buyer"), count("city")]).toEqual([2, 2, 3]);
    expect(at("anomaly", "copies-all").chip).toEqual({ kind: "copies", n: 7 });
    expect(marked(at("anomaly", "update").tables[0], "changed")).toEqual(["city@4", "city@5"]);
    expect(marked(at("anomaly", "conflict").tables[0], "bad")).toEqual([
      "city@1",
      "city@2",
      "city@4",
      "city@5",
    ]);
  });

  it("CASE-291: 주문 1002 를 지우면 C2 의 도시만 사라지고, P4 만 넣으면 빈 order_no 때문에 거부된다", () => {
    expect(at("anomaly", "delete").chip).toEqual({ kind: "lost", n: 1 });
    expect(marked(at("anomaly", "delete").tables[0], "gone")).toHaveLength(7);
    const insert = at("anomaly", "insert");
    expect(insert.chip?.kind).toBe("rejected");
    expect(insert.tables[0].rows[5]).toEqual([null, "P4", "lamp", null, null, null, null]);
    expect(marked(insert.tables[0], "bad")).toEqual(["order_no@6"]);
  });

  it("CASE-292: sku -> price 는 셋째 줄에서 깨지고, city -> buyer 는 다섯 줄을 통과한 뒤 여섯째 줄에서 깨진다", () => {
    expect(states("check").map((s) => s.chip?.kind ?? "-")).toEqual([
      "-",
      "first",
      "first",
      "violated",
      "first",
      "match",
      "first",
      "match",
      "clean",
      "violated",
    ]);
    const bad = at("check", "price-3");
    expect(marked(table(bad, "order_sheet"), "bad")).toEqual(["price@1", "price@3"]);
    expect(table(bad, "Map").rows).toEqual([
      ["P1", "1200"],
      ["P2", "8000"],
    ]);
    const grown = at("check", "buyer-6");
    expect(marked(table(grown, "order_sheet"), "bad")).toEqual(["buyer@1", "buyer@6"]);
    expect(marked(table(grown, "Map"), "bad")).toEqual(["buyer@1"]);
  });

  it("CASE-293: 장부의 후보 키는 (order_no, sku) 하나이고, 일부만으로 정해지는 열이 있어 2NF 가 아니다", () => {
    expect(candidateKeys(SHEET.cols, FDS)).toEqual([["order_no", "sku"]]);
    expect(normalForm(SHEET.cols, FDS)).toBe("1NF");
    // 대리 키 id 를 더해도 원래 키가 후보 키로 남아 부분 종속이 그대로다
    const withId = [...FDS, { x: ["id"], y: SHEET.cols }, { x: ["order_no", "sku"], y: ["id"] }];
    expect(candidateKeys(["id", ...SHEET.cols], withId)).toEqual([["id"], ["order_no", "sku"]]);
    expect(normalForm(["id", ...SHEET.cols], withId)).toBe("1NF");
    // (order_no, sku) 가 유일하지 않다고 보면 키는 id 하나이고, 같은 열들이 이행 종속이 되어 3NF 에서 걸린다
    const onlyId = [...FDS.slice(0, 3), { x: ["id"], y: SHEET.cols }];
    expect(candidateKeys(["id", ...SHEET.cols], onlyId)).toEqual([["id"]]);
    expect(normalForm(["id", ...SHEET.cols], onlyId)).toBe("2NF");
  });

  it("CASE-294: 나눌수록 사본이 7, 5, 1, 0 으로 줄고, 다시 조인하면 원래 다섯 줄이며, 이사는 한 칸이다", () => {
    const left = (stage: string) => at("split", stage).copies;
    expect(["start", "products", "orders", "buyers"].map(left)).toEqual([7, 5, 1, 0]);
    expect(forms(at("split", "products"))).toEqual({ order_sheet: "1NF", products: "BCNF" });
    expect(forms(at("split", "orders"))).toEqual({
      order_lines: "BCNF",
      products: "BCNF",
      orders: "2NF",
    });
    expect(Object.values(forms(at("split", "buyers")))).toEqual(["BCNF", "BCNF", "BCNF", "BCNF"]);
    const back = at("split", "join");
    expect(back.chip).toEqual({ kind: "equal", n: 5 });
    expect(table(back, "JOIN").rows).toEqual(SHEET.rows);
    const up = at("split", "update");
    expect(marked(table(up, "buyers"), "changed")).toEqual(["city@1"]);
    expect(marked(table(up, "JOIN"), "changed")).toEqual(["city@1", "city@2", "city@4", "city@5"]);
    expect(
      preservesFds(
        [
          ["order_no", "sku", "qty", "price"],
          ["sku", "item"],
          ["order_no", "buyer"],
          ["buyer", "city"],
        ],
        FDS,
      ),
    ).toBe(true);
  });

  it("CASE-295: city 로 나누면 조인이 2, 3, 5, 7줄로 자라 없던 줄 3개가 생기고, buyer 로 나누면 그대로다", () => {
    const grow = [1, 2, 3, 4].map((n) => table(at("lossy", `join-${n}`), "JOIN").rows.length);
    expect(grow).toEqual([2, 3, 5, 7]);
    const cmp = table(at("lossy", "compare"), "JOIN");
    const invented = cmp.rows.filter((_, i) => cmp.marks[i][0] === "bad");
    expect(invented).toEqual([
      ["1001", "C3", "Seoul"],
      ["1003", "C3", "Seoul"],
      ["1004", "C1", "Seoul"],
    ]);
    expect(at("lossy", "join-good").chip).toEqual({ kind: "equal", n: 4 });
    expect(table(at("lossy", "join-good"), "JOIN").rows).toEqual(ORDERS.rows);
    expect(losslessSplit(["order_no", "city"], ["city", "buyer"], FDS)).toBe(false);
    expect(losslessSplit(["order_no", "buyer"], ["buyer", "city"], FDS)).toBe(true);
  });

  it("CASE-297: products 에 없는 P9 는 외래 키가 거부한다", () => {
    const s = at("split", "fk");
    expect(s.chip?.kind).toBe("rejected");
    expect(marked(table(s, "order_lines"), "bad")).toEqual(["sku@6"]);
    expect(table(s, "products").rows.map((r) => r[0])).toEqual(["P1", "P2", "P3"]);
  });
});
