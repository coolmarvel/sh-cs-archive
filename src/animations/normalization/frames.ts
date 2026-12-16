// 정규화 장면의 프레임 (DB-009). 주문 장부 한 장으로 네 가지를 본다.
//   anomaly: 사본이 있는 표에서 갱신, 삭제, 삽입이 어긋나는 모습
//   split:   부분 종속과 이행 종속을 새 표로 보내고, 다시 조인하고, 한 칸만 고치고, 외래 키가 거부하는 모습
//   check:   종속 하나를 행마다 검사하기 (Map.putIfAbsent 와 같은 방법)
//   lossy:   키가 아닌 열로 나눴다가 합치면 없던 행이 생기는 모습과, 키로 나눈 경우
// 사본, 모순, 사라진 사실, 정규형, 조인 결과는 모두 relation.ts 가 계산한다. 여기에는 손으로 적은 답이 없다.
// 자바로 치면 frames 는 단계마다 찍은 불변 스냅숏의 List 이고, stateLine 은 toString() 이다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import {
  candidateKeys,
  checkFd,
  conflicts,
  copies,
  lostFacts,
  missingIn,
  naturalJoin,
  normalForm,
  orphans,
  project,
  projectFds,
  sameRows,
  update,
  type CellRef,
  type Fd,
  type Level,
  type Relation,
  type Value,
} from "./relation";

export const SCENARIOS = ["anomaly", "split", "check", "lossy"] as const;
export type Scenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<Scenario, string>> = {
  ko: { anomaly: "이상 현상", split: "표 나누기", check: "종속 검사", lossy: "잘못 나누기" },
  en: { anomaly: "Anomalies", split: "Splitting", check: "Checking", lossy: "A bad split" },
};

export const SHEET_COLS = ["order_no", "sku", "item", "buyer", "city", "qty", "price"] as const;

/** 주문 장부. 레슨의 order_sheet 표와 같은 다섯 행 */
export const SHEET: Relation = {
  cols: SHEET_COLS,
  rows: [
    ["1001", "P1", "pen", "C1", "Seoul", "2", "1200"],
    ["1001", "P2", "cup", "C1", "Seoul", "1", "8000"],
    ["1002", "P1", "pen", "C2", "Busan", "5", "1500"],
    ["1003", "P2", "cup", "C1", "Seoul", "3", "8000"],
    ["1003", "P3", "bag", "C1", "Seoul", "1", "30000"],
  ],
};

const ITEM: Fd = { x: ["sku"], y: ["item"] };
const BUYER: Fd = { x: ["order_no"], y: ["buyer"] };
const CITY: Fd = { x: ["buyer"], y: ["city"] };
const LINE: Fd = { x: ["order_no", "sku"], y: ["qty", "price"] };

/** 업무 규칙이 정한 종속 넷 */
export const FDS: readonly Fd[] = [ITEM, BUYER, CITY, LINE];

/** 잘못 나누기 장면의 표: 주문과 산 사람과 도시 */
export const ORDERS: Relation = {
  cols: ["order_no", "buyer", "city"],
  rows: [
    ["1001", "C1", "Seoul"],
    ["1002", "C2", "Busan"],
    ["1003", "C1", "Seoul"],
    ["1004", "C3", "Seoul"],
  ],
};

/** 칸 표시: copy 사본, now 지금 읽는 칸, changed 바뀌었거나 견주는 칸, bad 어긋난 칸, gone 지운 칸과 떠난 열, new 새로 생긴 칸 */
export type Mark = "plain" | "copy" | "now" | "changed" | "bad" | "gone" | "new";

export type SlotId =
  "sheet" | "products" | "orders" | "buyers" | "seen" | "left" | "right" | "joined";

export interface TableView {
  slot: SlotId;
  name: string;
  cols: readonly string[];
  /** 후보 키 (엔진이 구한 첫째). 장면에서는 머리 칸 아래 막대 */
  key: readonly string[];
  /** 만족하는 가장 높은 정규형. 보이지 않을 때는 null */
  level: Level | null;
  rows: readonly (readonly Value[])[];
  marks: readonly (readonly Mark[])[];
  /** 다른 표로 떠난 열 */
  moved: readonly string[];
}

export type ChipKind =
  | "copies"
  | "changed"
  | "conflict"
  | "lost"
  | "rejected"
  | "made"
  | "equal"
  | "first"
  | "match"
  | "violated"
  | "clean"
  | "rows"
  | "invented";

export interface NormState {
  scenario: Scenario;
  stage: string;
  /** 이 단계에서 한 일: SQL 또는 검사하는 종속 (언어와 상관없음) */
  op: string;
  chip: { kind: ChipKind; n: number } | null;
  /** 모든 표에 남은 사본 칸 수. 세지 않는 장면은 null */
  copies: number | null;
  tables: readonly TableView[];
}

type Text = Record<Locale, string>;
interface Step {
  state: NormState;
  caption: Text;
}

const grid = (r: Relation, mark: Mark = "plain"): Mark[][] =>
  r.rows.map((row) => row.map(() => mark));

/** 고른 칸에만 표시를 얹는다 */
function paint(r: Relation, marks: Mark[][], refs: readonly CellRef[], mark: Mark): Mark[][] {
  return marks.map((row, i) =>
    row.map((m, k) => (refs.some((c) => c.row === i && c.col === r.cols[k]) ? mark : m)),
  );
}

const cells = (rows: readonly number[], cols: readonly string[]): CellRef[] =>
  rows.flatMap((row) => cols.map((col) => ({ row, col })));

const localFds = (cols: readonly string[]) =>
  FDS.filter((fd) => [...fd.x, ...fd.y].every((c) => cols.includes(c)));

/** 후보 키와 정규형은 열 목록만으로 정해진다. 부분집합을 모두 보는 계산이라 한 번 구한 답을 적어 둔다 */
const design = new Map<string, { key: readonly string[]; level: Level }>();
function designOf(cols: readonly string[]) {
  const id = cols.join(" ");
  const known = design.get(id);
  if (known) return known;
  const made = {
    key: candidateKeys(cols, projectFds(cols, FDS))[0],
    level: normalForm(cols, FDS),
  };
  design.set(id, made);
  return made;
}

function view(
  slot: SlotId,
  name: string,
  r: Relation,
  marks: Mark[][] = grid(r),
  extra: Partial<TableView> = {},
): TableView {
  return {
    slot,
    name,
    cols: r.cols,
    ...designOf(r.cols),
    rows: r.rows,
    marks,
    moved: [],
    ...extra,
  };
}

const copyCount = (rs: readonly Relation[]) =>
  rs.reduce((a, r) => a + copies(r, localFds(r.cols)).length, 0);

/* ---------- 이상 현상 ---------- */

function anomalySteps(): Step[] {
  const base = (
    stage: string,
    op: string,
    chip: NormState["chip"],
    r: Relation,
    marks?: Mark[][],
  ): NormState => ({
    scenario: "anomaly",
    stage,
    op,
    chip,
    copies: null,
    tables: [view("sheet", "order_sheet", r, marks)],
  });
  const items = copies(SHEET, [ITEM]);
  const all = copies(SHEET, FDS);
  const c1 = SHEET.rows.filter((row) => row[3] === "C1").length;

  const moved = update(SHEET, { col: "order_no", value: "1003" }, { col: "city", value: "Jeju" });
  const broken = conflicts(moved.relation, CITY);
  const cities = project({ cols: SHEET.cols, rows: broken.map((i) => moved.relation.rows[i]) }, [
    "buyer",
    "city",
  ]).rows.map((row) => row[1]);

  const cancelled = SHEET.rows.flatMap((row, i) => (row[0] === "1002" ? [i] : []));
  const after: Relation = {
    cols: SHEET.cols,
    rows: SHEET.rows.filter((_, i) => !cancelled.includes(i)),
  };
  const lost = lostFacts(SHEET, after, [ITEM, CITY]);

  const lamp: Relation = {
    cols: SHEET.cols,
    rows: [...SHEET.rows, [null, "P4", "lamp", null, null, null, null]],
  };
  const key = candidateKeys(SHEET.cols, FDS)[0];
  const emptyKeys = key.filter((c) => lamp.rows[5][SHEET.cols.indexOf(c)] === null);

  return [
    {
      state: base("start", "SELECT * FROM order_sheet", null, SHEET),
      caption: {
        ko: "주문 장부 한 장입니다. 한 줄은 주문 하나에 든 상품 하나이고, 파란 막대가 붙은 order_no 와 sku 두 열이 키입니다. buyer 는 산 사람, city 는 그 사람이 사는 도시입니다.",
        en: "This is one order sheet. Each row is one product in one order, and the two columns with the blue bar, order_no and sku, are the key. buyer is who bought, and city is where that person lives.",
      },
    },
    {
      state: base(
        "copies-item",
        "sku -> item",
        { kind: "copies", n: items.length },
        SHEET,
        paint(SHEET, grid(SHEET), items, "copy"),
      ),
      caption: {
        ko: `상품 번호 sku 를 알면 이름 item 은 정해집니다. 그런데 P1 은 pen, P2 는 cup 이라는 사실이 두 번씩 적혀 있습니다. 두 번째로 적힌 ${items.length}칸은 사본입니다.`,
        en: `Once you know the product number sku, its name item is settled. Yet "P1 is a pen" and "P2 is a cup" are each written twice. The ${items.length} cells written the second time are copies.`,
      },
    },
    {
      state: base(
        "copies-all",
        "sku -> item, order_no -> buyer, buyer -> city",
        { kind: "copies", n: all.length },
        SHEET,
        paint(SHEET, grid(SHEET), all, "copy"),
      ),
      caption: {
        ko: `주문마다 산 사람이 정해지고, 사람마다 도시가 정해집니다. 이 사본까지 세면 모두 ${all.length}칸입니다. C1 의 도시는 ${c1}줄에 되풀이해 적혀 있습니다.`,
        en: `Each order has one buyer, and each buyer has one city. Counting those copies too, there are ${all.length} of them. The city of C1 is written in ${c1} rows.`,
      },
    },
    {
      state: base(
        "update",
        "UPDATE order_sheet SET city = 'Jeju' WHERE order_no = 1003",
        { kind: "changed", n: moved.rows.length },
        moved.relation,
        paint(SHEET, grid(SHEET), cells(moved.rows, ["city"]), "changed"),
      ),
      caption: {
        ko: `C1 이 Jeju 로 이사했습니다. 그런데 조건을 주문 1003 으로만 적었습니다. ${moved.rows.length}칸만 바뀌고 주문 1001 의 두 칸은 그대로 Seoul 입니다.`,
        en: `C1 moved to Jeju, but the condition only names order 1003. ${moved.rows.length} cells change, and the two cells of order 1001 still say Seoul.`,
      },
    },
    {
      state: base(
        "conflict",
        "buyer -> city",
        { kind: "conflict", n: broken.length },
        moved.relation,
        paint(SHEET, grid(SHEET), cells(broken, ["city"]), "bad"),
      ),
      caption: {
        ko: `이제 C1 의 도시가 ${cities.join(" 이기도 하고 ")} 이기도 합니다. 어느 쪽이 맞는지 표만 보고는 알 수 없습니다. 사본 가운데 일부만 고쳐서 생기는 이 모순이 갱신 이상입니다.`,
        en: `Now C1 lives in both ${cities.join(" and ")}. The table alone cannot tell which is right. This contradiction, caused by changing only some of the copies, is the update anomaly.`,
      },
    },
    {
      state: base(
        "delete",
        "DELETE FROM order_sheet WHERE order_no = 1002",
        { kind: "lost", n: lost.length },
        SHEET,
        paint(SHEET, grid(SHEET), cells(cancelled, SHEET.cols), "gone"),
      ),
      caption: {
        ko: `되돌린 뒤 이번에는 주문 1002 를 취소하며 지웁니다. ${lost[0].values[0]} 가 ${lost[0].values[1]} 에 산다는 사실은 이 줄에만 있었으니 함께 사라집니다. 이것이 삭제 이상입니다.`,
        en: `Roll that back, then delete order 1002 because it was cancelled. The fact that ${lost[0].values[0]} lives in ${lost[0].values[1]} was only in this row, so it disappears too. This is the delete anomaly.`,
      },
    },
    {
      state: base(
        "insert",
        "INSERT INTO order_sheet (sku, item) VALUES ('P4', 'lamp')",
        { kind: "rejected", n: emptyKeys.length },
        lamp,
        paint(
          lamp,
          paint(lamp, grid(lamp), cells([5], ["sku", "item"]), "changed"),
          cells([5], emptyKeys),
          "bad",
        ),
      ),
      caption: {
        ko: `새 상품 P4 를 등록하려 합니다. 아직 주문이 없어 ${emptyKeys.join(", ")} 를 채울 수 없는데, 키 열은 비울 수 없어 데이터베이스가 거부합니다. 이것이 삽입 이상입니다.`,
        en: `Now try to register a new product, P4. No order has it yet, so ${emptyKeys.join(", ")} stays empty, and a key column may not be empty, so the database rejects the row. This is the insert anomaly.`,
      },
    },
    {
      state: base(
        "end",
        "SELECT * FROM order_sheet",
        { kind: "copies", n: all.length },
        SHEET,
        paint(SHEET, grid(SHEET), all, "copy"),
      ),
      caption: {
        ko: "세 이상의 뿌리는 하나입니다. 상품, 사람, 주문에 대한 사실이 한 줄에 섞여 있어서 하나를 건드리면 다른 것이 딸려 옵니다. 표 나누기 장면에서 사실마다 제자리를 찾아 줍니다.",
        en: "The three anomalies share one root. Facts about products, people and orders sit mixed in one row, so touching one drags the others along. The Splitting scene gives each fact its own place.",
      },
    },
  ];
}

/* ---------- 표 나누기 ---------- */

function splitSteps(): Step[] {
  const PRODUCTS = ["sku", "item"];
  const ORDERS3 = ["order_no", "buyer", "city"];
  const ORDERS2 = ["order_no", "buyer"];
  const BUYERS = ["buyer", "city"];
  const LINES = ["order_no", "sku", "qty", "price"];

  const products = project(SHEET, PRODUCTS);
  const orders3 = project(SHEET, ORDERS3);
  const orders = project(orders3, ORDERS2);
  const buyers = project(orders3, BUYERS);
  const lines = project(SHEET, LINES);
  const noItem = project(
    SHEET,
    SHEET.cols.filter((c) => c !== "item"),
  );

  /** 떠난 열은 자리만 남긴다. 정규형과 키는 남은 열로 구한다 */
  const top = (name: string, moved: string[], marks?: Mark[][]): TableView => {
    const left = SHEET.cols.filter((c) => !moved.includes(c));
    const m = (marks ?? grid(SHEET)).map((row) =>
      row.map((x, k) => (moved.includes(SHEET.cols[k]) ? "gone" : x)),
    );
    return view("sheet", name, SHEET, m, {
      moved,
      ...designOf(left),
    });
  };
  /** 떠난 열이 있는 orders: 열 자리는 셋 그대로 둔다 */
  const ordersAfter = (marks?: Mark[][]) =>
    view(
      "orders",
      "orders",
      orders3,
      paint(
        orders3,
        marks ?? grid(orders3),
        cells(
          orders3.rows.map((_, i) => i),
          ["city"],
        ),
        "gone",
      ),
      {
        moved: ["city"],
        ...designOf(ORDERS2),
      },
    );

  const join = (b: Relation) =>
    project(naturalJoin(naturalJoin(naturalJoin(lines, orders), b), products), SHEET.cols);
  const back = join(buyers);
  const moved = update(buyers, { col: "buyer", value: "C1" }, { col: "city", value: "Jeju" });
  const backAfter = join(moved.relation);
  const touched = back.rows.flatMap((row, i) => (row[4] !== backAfter.rows[i][4] ? [i] : []));
  /** 조인 결과는 저장한 표가 아니라서 키와 정규형을 적지 않는다 */
  const joined = (r: Relation, marks: Mark[][]) =>
    view("sheet", "JOIN", r, marks, { level: null, key: [] });

  const bad: Relation = { cols: LINES, rows: [...lines.rows, ["1003", "P9", "1", "500"]] };
  const orphan = orphans(bad, products, ["sku"]);
  const tried: Relation = {
    cols: SHEET.cols,
    rows: [...SHEET.rows, ["1003", "P9", null, null, null, "1", "500"]],
  };
  const gone = ["item", "buyer", "city"];
  const triedMarks = grid(tried).map((row, i) =>
    row.map((_, k): Mark => {
      const col = SHEET.cols[k];
      if (gone.includes(col)) return "gone";
      if (i !== orphan[0]) return "plain";
      return col === "sku" ? "bad" : "changed";
    }),
  );

  const st = (
    stage: string,
    op: string,
    chip: NormState["chip"],
    rels: readonly Relation[],
    tables: readonly TableView[],
  ): NormState => ({ scenario: "split", stage, op, chip, copies: copyCount(rels), tables });
  const P = (marks?: Mark[][]) => view("products", "products", products, marks);
  const B = (r: Relation, marks?: Mark[][]) => view("buyers", "buyers", r, marks);

  const all = copies(SHEET, FDS);
  const inOrders = copies(orders3, localFds(ORDERS3));
  const n0 = copyCount([SHEET]);
  const n1 = copyCount([noItem, products]);
  const n2 = copyCount([lines, products, orders3]);
  const final = [lines, products, orders, buyers];
  const n3 = copyCount(final);

  return [
    {
      state: st("start", "order_sheet", null, [SHEET], [top("order_sheet", [])]),
      caption: {
        ko: `같은 장부입니다. 칸마다 값이 하나씩이라 1NF 는 지키지만 사본이 ${n0}칸 있습니다. 이제 열을 제 사실이 있어야 할 표로 하나씩 보냅니다.`,
        en: `The same sheet. Every cell holds one value, so it is in 1NF, but it has ${n0} copies. Now each column moves to the table where its fact belongs.`,
      },
    },
    {
      state: st(
        "partial",
        "sku -> item, order_no -> buyer, buyer -> city",
        { kind: "copies", n: all.length },
        [SHEET],
        [top("order_sheet", [], paint(SHEET, grid(SHEET), all, "copy"))],
      ),
      caption: {
        ko: "item 은 sku 만 알면, buyer 와 city 는 order_no 만 알면 정해집니다. 키 전체가 아니라 키의 일부에 달린 열들입니다. 이 부분 종속이 2NF 를 깨뜨립니다.",
        en: "item is settled by sku alone, and buyer and city by order_no alone. They hang on part of the key, not on the whole key. These partial dependencies break 2NF.",
      },
    },
    {
      state: st(
        "products",
        "CREATE TABLE products AS SELECT DISTINCT sku, item FROM order_sheet",
        { kind: "made", n: products.rows.length },
        [noItem, products],
        [top("order_sheet", ["item"]), P(grid(products, "new"))],
      ),
      caption: {
        ko: `sku 와 item 을 products 로 보냅니다. ${SHEET.rows.length}줄이 DISTINCT 를 거쳐 ${products.rows.length}줄이 되었습니다. 장부의 점선은 열이 떠난 자리입니다. 사본은 ${n0}칸에서 ${n1}칸으로 줄었습니다.`,
        en: `sku and item move to products. DISTINCT turns ${SHEET.rows.length} rows into ${products.rows.length}. The dashed cells in the sheet are where the column was. Copies drop from ${n0} to ${n1}.`,
      },
    },
    {
      state: st(
        "orders",
        "CREATE TABLE orders AS SELECT DISTINCT order_no, buyer, city FROM order_sheet",
        { kind: "made", n: orders3.rows.length },
        [lines, products, orders3],
        [top("order_lines", gone), P(), view("orders", "orders", orders3, grid(orders3, "new"))],
      ),
      caption: {
        ko: `order_no 에 달린 buyer 와 city 는 orders 로 갑니다. 장부에는 키와 qty, price 만 남아 이름을 order_lines 로 바꿉니다. 부분 종속이 사라져 세 표가 모두 2NF 를 지키고, 사본은 ${n2}칸입니다.`,
        en: `buyer and city, which hang on order_no, go to orders. Only the key, qty and price remain, so the sheet is renamed order_lines. The partial dependencies are gone, all three tables meet 2NF, and ${n2} copy is left.`,
      },
    },
    {
      state: st(
        "transitive",
        "order_no -> buyer -> city",
        { kind: "copies", n: inOrders.length },
        [lines, products, orders3],
        [
          top("order_lines", gone),
          P(),
          view("orders", "orders", orders3, paint(orders3, grid(orders3), inOrders, "copy")),
        ],
      ),
      caption: {
        ko: "orders 에 C1 의 도시가 아직 두 번 적혀 있습니다. city 는 buyer 에 달린 사실인데, buyer 는 이 표의 키가 아닙니다. 키에서 buyer 를 거쳐 닿는 이 이행 종속이 3NF 를 깨뜨립니다.",
        en: "orders still writes the city of C1 twice. city is a fact about buyer, and buyer is not a key of this table. This transitive dependency, reached from the key through buyer, breaks 3NF.",
      },
    },
    {
      state: st(
        "buyers",
        "CREATE TABLE buyers AS SELECT DISTINCT buyer, city FROM orders",
        { kind: "made", n: buyers.rows.length },
        final,
        [top("order_lines", gone), P(), ordersAfter(), B(buyers, grid(buyers, "new"))],
      ),
      caption: {
        ko: `buyer 와 city 를 buyers 로 보냅니다. 이제 사본은 ${n3}칸입니다. 네 표가 모두 3NF 를 지키고, 그보다 엄격한 BCNF 도 지킵니다.`,
        en: `buyer and city move to buyers, and the copies are down to ${n3}. All four tables meet 3NF, and also the stricter BCNF.`,
      },
    },
    {
      state: st(
        "join",
        "order_lines JOIN orders JOIN buyers JOIN products",
        { kind: sameRows(SHEET, back) ? "equal" : "rows", n: back.rows.length },
        final,
        [
          joined(
            back,
            paint(
              back,
              grid(back),
              cells(
                back.rows.map((_, i) => i),
                gone,
              ),
              "new",
            ),
          ),
          P(),
          ordersAfter(),
          B(buyers),
        ],
      ),
      caption: {
        ko: `네 표를 다시 조인하면 처음의 ${back.rows.length}줄이 그대로 나옵니다. 없어진 줄도, 새로 생긴 줄도 없습니다. 나눴지만 잃은 것이 없는 무손실 분해입니다.`,
        en: `Join the four tables and the original ${back.rows.length} rows come back. No row is missing and no row is new. The split lost nothing: it is a lossless decomposition.`,
      },
    },
    {
      state: st(
        "update",
        "UPDATE buyers SET city = 'Jeju' WHERE buyer = 'C1'",
        { kind: "changed", n: moved.rows.length },
        [lines, products, orders, moved.relation],
        [
          joined(backAfter, paint(backAfter, grid(backAfter), cells(touched, ["city"]), "changed")),
          P(),
          ordersAfter(),
          B(moved.relation, paint(buyers, grid(buyers), cells(moved.rows, ["city"]), "changed")),
        ],
      ),
      caption: {
        ko: `C1 의 이사는 이제 buyers 의 ${moved.rows.length}칸만 고치면 됩니다. 조인한 결과에서는 ${touched.length}줄의 도시가 함께 바뀌어 있습니다. 사본이 없으니 서로 어긋날 일도 없습니다.`,
        en: `C1's move is now ${moved.rows.length} cell in buyers. In the join result, the city changed in ${touched.length} rows at once. With no copies, nothing can disagree.`,
      },
    },
    {
      state: st(
        "fk",
        "INSERT INTO order_lines VALUES (1003, 'P9', 1, 500)",
        { kind: "rejected", n: orphan.length },
        [lines, products, orders, moved.relation],
        [
          view("sheet", "order_lines", tried, triedMarks, {
            moved: gone,
            ...designOf(LINES),
          }),
          P(),
          ordersAfter(),
          B(moved.relation),
        ],
      ),
      caption: {
        ko: "order_lines 의 sku 에는 products 를 가리키는 외래 키를 걸어 두었습니다. products 에 없는 P9 를 넣으려 하자 외래 키가 거부합니다. 표를 나눈 뒤 표 사이의 약속을 지키는 일은 외래 키가 맡습니다.",
        en: "The sku of order_lines has a foreign key to products. This line tries to order P9, which is not in products, and the foreign key rejects it. After a split, foreign keys keep the promises between the tables.",
      },
    },
  ];
}

/* ---------- 종속 검사 ---------- */

function checkSteps(): Step[] {
  const PRICE: Fd = { x: ["sku"], y: ["price"] };
  const LIVES: Fd = { x: ["city"], y: ["buyer"] };
  const grown: Relation = {
    cols: SHEET.cols,
    rows: [...SHEET.rows, ["1004", "P1", "pen", "C3", "Seoul", "1", "1500"]],
  };
  const label = (fd: Fd) => `${fd.x.join(", ")} -> ${fd.y.join(", ")} ?`;

  const snap = (
    stage: string,
    fd: Fd,
    r: Relation,
    upto: number,
    chip: ChipKind | null,
  ): NormState => {
    const steps = checkFd(r, fd).slice(0, upto);
    const now = steps.at(-1);
    const first = steps.filter((s) => s.first === null).map((s) => r.rows[s.row]);
    const pair = [...fd.x, ...fd.y];
    const seen = project({ cols: r.cols, rows: first }, pair);
    let marks = grid(r);
    let seenMarks = grid(seen);
    if (now) {
      if (now.first !== null) marks = paint(r, marks, cells([now.first], pair), "changed");
      marks = paint(r, marks, cells([now.row], pair), "now");
      if (!now.ok) marks = paint(r, marks, cells([now.first!, now.row], fd.y), "bad");
      const x = r.rows[now.row][r.cols.indexOf(fd.x[0])];
      const at = seen.rows.findIndex((row) => row[0] === x);
      seenMarks = paint(
        seen,
        seenMarks,
        cells([at], now.ok ? pair : fd.y),
        now.first === null ? "new" : now.ok ? "changed" : "bad",
      );
    }
    return {
      scenario: "check",
      stage,
      op: label(fd),
      chip: chip ? { kind: chip, n: steps.length } : null,
      copies: null,
      tables: [
        view("sheet", "order_sheet", r, marks, { level: null }),
        view("seen", "Map", { cols: pair, rows: seen.rows }, seenMarks, {
          level: null,
          key: fd.x,
        }),
      ],
    };
  };
  const kind = (fd: Fd, r: Relation, i: number): ChipKind => {
    const s = checkFd(r, fd)[i];
    return !s.ok ? "violated" : s.first === null ? "first" : "match";
  };
  const n = SHEET.rows.length;
  return [
    {
      state: snap("start", PRICE, SHEET, 0, null),
      caption: {
        ko: "sku 를 알면 price 가 하나로 정해질까요? 자바의 Map 처럼 sku 를 열쇠, price 를 값으로 적어 가며 위에서부터 한 줄씩 읽습니다.",
        en: "Does sku settle price? Read the rows from the top, writing sku as the key and price as the value, the way you would fill a Java Map.",
      },
    },
    {
      state: snap("price-1", PRICE, SHEET, 1, kind(PRICE, SHEET, 0)),
      caption: {
        ko: "P1 은 처음 보는 값입니다. 견줄 것이 없으니 1200 을 적어 둡니다.",
        en: "P1 is new. There is nothing to compare it with, so write down 1200.",
      },
    },
    {
      state: snap("price-2", PRICE, SHEET, 2, kind(PRICE, SHEET, 1)),
      caption: {
        ko: "P2 도 처음입니다. 8000 을 적어 둡니다.",
        en: "P2 is new as well. Write down 8000.",
      },
    },
    {
      state: snap("price-3", PRICE, SHEET, 3, kind(PRICE, SHEET, 2)),
      caption: {
        ko: "P1 이 다시 나왔는데 이번에는 1500 입니다. 적어 둔 1200 과 다르니 sku -> price 는 성립하지 않습니다. price 는 상품이 아니라 그때 그 주문 줄에 대한 사실입니다.",
        en: "P1 comes up again, this time with 1500. It differs from the 1200 we wrote, so sku -> price does not hold. price is a fact about that order line at that time, not about the product.",
      },
    },
    {
      state: snap("buyer-1", LIVES, SHEET, 1, kind(LIVES, SHEET, 0)),
      caption: {
        ko: "이번에는 city 를 알면 buyer 가 정해지는지 봅니다. 첫 줄의 Seoul 은 처음이라 C1 을 적어 둡니다.",
        en: "Now ask whether city settles buyer. Seoul in the first row is new, so write down C1.",
      },
    },
    {
      state: snap("buyer-2", LIVES, SHEET, 2, kind(LIVES, SHEET, 1)),
      caption: {
        ko: "둘째 줄도 Seoul 이고 buyer 는 적어 둔 C1 과 같습니다. 계속 읽습니다.",
        en: "The second row is Seoul too, and its buyer matches the C1 we wrote. Keep reading.",
      },
    },
    {
      state: snap("buyer-3", LIVES, SHEET, 3, kind(LIVES, SHEET, 2)),
      caption: {
        ko: "Busan 은 처음입니다. C2 를 적어 둡니다.",
        en: "Busan is new. Write down C2.",
      },
    },
    {
      state: snap("buyer-4", LIVES, SHEET, 4, kind(LIVES, SHEET, 3)),
      caption: {
        ko: "넷째 줄은 다시 Seoul 이고 C1 입니다. 적어 둔 값과 같습니다.",
        en: "The fourth row is Seoul and C1 again, the same as we wrote.",
      },
    },
    {
      state: snap(
        "buyer-5",
        LIVES,
        SHEET,
        n,
        checkFd(SHEET, LIVES).every((s) => s.ok) ? "clean" : "violated",
      ),
      caption: {
        ko: `${n}줄을 다 읽었지만 어긋난 곳이 없습니다. 그렇다고 city -> buyer 가 규칙은 아닙니다. 한 도시에 손님이 한 명뿐이라는 약속은 누구도 하지 않았습니다.`,
        en: `All ${n} rows are read and nothing disagrees. That does not make city -> buyer a rule. Nobody promised that a city has only one customer.`,
      },
    },
    {
      state: snap("buyer-6", LIVES, grown, grown.rows.length, kind(LIVES, grown, n)),
      caption: {
        ko: "Seoul 에 사는 C3 이 주문하자 바로 깨집니다. 데이터는 종속이 틀렸음을 보일 수는 있어도 맞음을 증명하지는 못합니다. 종속은 업무 규칙에서 나옵니다.",
        en: "C3, who also lives in Seoul, places an order, and it breaks at once. Data can show that a dependency is false, but never prove that it is true. Dependencies come from the rules of the business.",
      },
    },
  ];
}

/* ---------- 잘못 나누기 ---------- */

function lossySteps(): Step[] {
  const orderCity = project(ORDERS, ["order_no", "city"]);
  const cityBuyer = project(ORDERS, ["city", "buyer"]);
  const orderBuyer = project(ORDERS, ["order_no", "buyer"]);
  const buyerCity = project(ORDERS, ["buyer", "city"]);
  const cols = ORDERS.cols;
  /** 왼쪽 표의 앞 n 줄까지 조인한 결과 */
  const joinUpTo = (a: Relation, b: Relation, n: number) =>
    project(naturalJoin({ cols: a.cols, rows: a.rows.slice(0, n) }, b), cols);
  const orig = () => view("sheet", "orders", ORDERS, grid(ORDERS), { level: null });
  const plain = (slot: SlotId, name: string, r: Relation, marks?: Mark[][]) =>
    view(slot, name, r, marks, { level: null });
  const join = (r: Relation, marks: Mark[][]) =>
    view("joined", "JOIN", r, marks, { level: null, key: [] });
  const st = (
    stage: string,
    op: string,
    chip: NormState["chip"],
    tables: readonly TableView[],
  ): NormState => ({ scenario: "lossy", stage, op, chip, copies: null, tables });

  const OP = "order_city JOIN city_buyer USING (city)";
  const full = joinUpTo(orderCity, cityBuyer, orderCity.rows.length);
  const extra = missingIn(full, ORDERS);
  const good = joinUpTo(orderBuyer, buyerCity, orderBuyer.rows.length);

  const joinStep = (n: number, caption: (hits: Value[], total: number) => Text): Step => {
    const row = orderCity.rows[n - 1];
    const before = joinUpTo(orderCity, cityBuyer, n - 1).rows.length;
    const r = joinUpTo(orderCity, cityBuyer, n);
    const hit = cityBuyer.rows.flatMap((q, i) => (q[0] === row[1] ? [i] : []));
    return {
      state: st(`join-${n}`, OP, { kind: "rows", n: r.rows.length }, [
        orig(),
        plain(
          "left",
          "order_city",
          orderCity,
          paint(orderCity, grid(orderCity), cells([n - 1], orderCity.cols), "now"),
        ),
        plain(
          "right",
          "city_buyer",
          cityBuyer,
          paint(cityBuyer, grid(cityBuyer), cells(hit, cityBuyer.cols), "changed"),
        ),
        join(
          r,
          grid(r).map((m, i) => m.map((): Mark => (i >= before ? "new" : "plain"))),
        ),
      ]),
      caption: caption(
        hit.map((i) => cityBuyer.rows[i][1]),
        r.rows.length,
      ),
    };
  };

  return [
    {
      state: st("start", "SELECT * FROM orders", null, [orig()]),
      caption: {
        ko: "주문 번호, 산 사람, 사는 도시가 든 표입니다. C1 과 C3 이 둘 다 Seoul 에 삽니다. 이 표를 둘로 나눴다가 다시 합쳐 봅니다.",
        en: "This table holds the order number, the buyer and the buyer's city. C1 and C3 both live in Seoul. Split it in two, then put it back together.",
      },
    },
    {
      state: st("cut-city", "orders = (order_no, city) + (city, buyer)", null, [
        orig(),
        plain("left", "order_city", orderCity, grid(orderCity, "new")),
        plain("right", "city_buyer", cityBuyer, grid(cityBuyer, "new")),
      ]),
      caption: {
        ko: `city 를 양쪽에 남기고 나눕니다. order_city 는 ${orderCity.rows.length}줄, city_buyer 는 ${cityBuyer.rows.length}줄입니다. 이어 줄 열 city 는 두 표 어디에서도 키가 아닙니다.`,
        en: `Cut it so that both sides keep city. order_city has ${orderCity.rows.length} rows and city_buyer has ${cityBuyer.rows.length}. The linking column, city, is not a key of either table.`,
      },
    },
    joinStep(1, (hits, total) => ({
      ko: `다시 합칩니다. 주문 1001 의 Seoul 을 찾으니 ${hits.join(" 과 ")} 이 모두 걸려 ${total}줄이 나옵니다. C3 은 이 주문을 한 적이 없습니다.`,
      en: `Join them again. Looking up Seoul for order 1001 finds both ${hits.join(" and ")}, so ${total} rows come out. C3 never placed this order.`,
    })),
    joinStep(2, (hits, total) => ({
      ko: `주문 1002 의 Busan 에는 ${hits.join(", ")} 한 명뿐이라 맞는 줄 하나만 더해져 ${total}줄입니다.`,
      en: `For order 1002, Busan has only ${hits.join(", ")}, so one correct row is added, ${total} in all.`,
    })),
    joinStep(3, (hits, total) => ({
      ko: `주문 1003 의 Seoul 도 ${hits.join(" 과 ")} 에 모두 이어집니다. ${total}줄이 되었습니다.`,
      en: `Seoul for order 1003 also links to both ${hits.join(" and ")}. That makes ${total} rows.`,
    })),
    joinStep(4, (hits, total) => ({
      ko: `주문 1004 도 마찬가지로 ${hits.length}줄이 더해집니다. 조인 결과는 모두 ${total}줄입니다.`,
      en: `Order 1004 adds ${hits.length} rows the same way. The join result has ${total} rows.`,
    })),
    {
      state: st("compare", OP, { kind: "invented", n: extra.length }, [
        orig(),
        plain("left", "order_city", orderCity),
        plain("right", "city_buyer", cityBuyer),
        join(full, paint(full, grid(full), cells(extra, cols), "bad")),
      ]),
      caption: {
        ko: `원래 표와 견주면 ${ORDERS.rows.length}줄이 ${full.rows.length}줄이 되었고, ${extra.length}줄은 없던 주문입니다. 줄은 늘었지만 누가 주문했는지 알 수 없게 되었으니 정보를 잃은 손실 분해입니다.`,
        en: `Against the original, ${ORDERS.rows.length} rows became ${full.rows.length}, and ${extra.length} of them are orders that never happened. There are more rows, but we can no longer tell who ordered, so information was lost: a lossy decomposition.`,
      },
    },
    {
      state: st("cut-buyer", "orders = (order_no, buyer) + (buyer, city)", null, [
        orig(),
        plain("left", "order_buyer", orderBuyer, grid(orderBuyer, "new")),
        plain("right", "buyer_city", buyerCity, grid(buyerCity, "new")),
      ]),
      caption: {
        ko: "이번에는 buyer 를 양쪽에 남깁니다. buyer 는 buyer_city 의 키라서, 어떤 주문이든 이어지는 줄이 하나뿐입니다.",
        en: "This time both sides keep buyer. buyer is the key of buyer_city, so every order links to exactly one row.",
      },
    },
    {
      state: st(
        "join-good",
        "order_buyer JOIN buyer_city USING (buyer)",
        { kind: sameRows(good, ORDERS) ? "equal" : "rows", n: good.rows.length },
        [
          orig(),
          plain("left", "order_buyer", orderBuyer),
          plain("right", "buyer_city", buyerCity),
          join(good, grid(good, "new")),
        ],
      ),
      caption: {
        ko: `합치면 처음의 ${good.rows.length}줄이 그대로 돌아옵니다. 나눌 때 양쪽에 남기는 열이 어느 한쪽의 키이면, 다시 합쳐도 없던 줄이 생기지 않습니다.`,
        en: `Joined again, the original ${good.rows.length} rows come back. If the column kept on both sides is a key of one of them, no new rows appear when you join.`,
      },
    },
  ];
}

const BUILD: Record<Scenario, () => Step[]> = {
  anomaly: anomalySteps,
  split: splitSteps,
  check: checkSteps,
  lossy: lossySteps,
};

export function normFrames(scenario: Scenario, locale: Locale): Frame<NormState>[] {
  return BUILD[scenario]().map((s) => ({ state: s.state, caption: s.caption[locale] }));
}

/** 언어와 상관없는 상태 한 줄. 줄 번호는 1부터 */
export function stateLine(s: NormState): string {
  const parts = s.tables.map((t) => {
    const cols = t.cols.filter((c) => !t.moved.includes(c));
    const marked = new Map<Mark, string[]>();
    t.marks.forEach((row, i) =>
      row.forEach((m, k) => {
        if (m === "plain" || t.moved.includes(t.cols[k])) return;
        marked.set(m, [...(marked.get(m) ?? []), `${t.cols[k]}@${i + 1}`]);
      }),
    );
    const whole = t.rows.length * cols.length;
    const marks = [...marked].map(([m, at]) =>
      at.length === whole ? `${m} all` : `${m} ${at.join(" ")}`,
    );
    const head = `${t.name}(${cols.join(", ")})${t.level ? ` ${t.level}` : ""} ${t.rows.length} ${t.rows.length === 1 ? "row" : "rows"}`;
    return marks.length ? `${head} [${marks.join("; ")}]` : head;
  });
  const chip = s.chip ? ` = ${s.chip.kind} ${s.chip.n}` : "";
  const left = s.copies === null ? "" : `; copies left ${s.copies}`;
  return `${s.scenario} ${s.stage}: ${s.op}${chip}; ${parts.join("; ")}${left}`;
}
