// 주문 하나에 상품이 여럿인 장부와 그것을 나눈 표들 (DB-009). 제2정규형과 제3정규형의 장면이 함께 쓴다.
import {
  BAG,
  BUSAN,
  CUP,
  JON,
  MIA,
  PEN,
  SEOUL,
  type Word,
} from "@/animations/update-anomalies/ledger";

/** 장부의 한 줄. id 는 줄이 옮겨 가도 바뀌지 않는 이름이다 */
export interface Line {
  id: number;
  no: number;
  item: Word;
  qty: number;
  who: Word;
  city: Word;
}
export type Col = keyof Line;

export const LINES: readonly Line[] = [
  { id: 1, no: 1, item: PEN, qty: 2, who: MIA, city: SEOUL },
  { id: 2, no: 1, item: CUP, qty: 1, who: MIA, city: SEOUL },
  { id: 3, no: 2, item: PEN, qty: 5, who: JON, city: BUSAN },
  { id: 4, no: 3, item: BAG, qty: 1, who: MIA, city: SEOUL },
];

export type PartName = "sheet" | "items" | "orders" | "people";
/** 표 하나: 어느 열을 두고 무엇이 키인가 */
export interface Part {
  name: PartName;
  cols: readonly Col[];
  keys: readonly Col[];
  rows: readonly Line[];
  /** 이름을 따로 붙일 때 */
  title?: Word;
}

/** 고른 열만 남긴다. 남은 값이 모두 같은 줄은 먼저 나온 하나만 둔다 (SELECT DISTINCT) */
export const project = (rows: readonly Line[], cols: readonly Col[]): Line[] =>
  rows.filter((r, i) => rows.findIndex((x) => cols.every((c) => x[c] === r[c])) === i);

const part = (name: PartName, keys: Col[], more: Col[], rows: readonly Line[]): Part => ({
  name,
  keys,
  cols: [...keys, ...more],
  rows: project(rows, [...keys, ...more]),
});
export const sheetOf = (rows: readonly Line[]): Part[] => [
  part("sheet", ["no", "item"], ["qty", "who", "city"], rows),
];
/** 키의 일부(주문)가 정하는 열을 떼어 낸 두 표 */
export const secondOf = (rows: readonly Line[]): Part[] => [
  part("items", ["no", "item"], ["qty"], rows),
  part("orders", ["no"], ["who", "city"], rows),
];
/** 키가 아닌 열(손님)이 정하는 열까지 떼어 낸 세 표 */
export const thirdOf = (rows: readonly Line[]): Part[] => [
  part("items", ["no", "item"], ["qty"], rows),
  part("orders", ["no"], ["who"], rows),
  part("people", ["who"], ["city"], rows),
];

/** 같은 칸은 어느 표에 있든 이름이 같다. 나눌 때 새로 적는 키 칸만 이름이 다르다 */
export const cellKey = (name: PartName, col: Col, id: number) =>
  name === "orders" && col === "no"
    ? `order-${id}`
    : name === "people" && col === "who"
      ? `person-${id}`
      : `${col}-${id}`;

/** x 가 y 를 정하는 표에서, 앞줄에 이미 있는 y 를 또 적은 칸 */
export const repeats = (rows: readonly Line[], x: Col, y: Col): string[] =>
  rows
    .filter((r, i) => rows.slice(0, i).some((q) => q[x] === r[x]))
    .map((r) => cellKey("sheet", y, r.id));

/** 표들을 이름이 같은 열로 다시 잇는다 */
export function joinAll(parts: readonly Part[]): Partial<Line>[] {
  let out: Partial<Line>[] = [{}];
  for (const p of parts)
    out = out.flatMap((left) =>
      p.rows
        .filter((r) => p.cols.every((c) => !(c in left) || left[c] === r[c]))
        .map((r) => ({ ...left, ...Object.fromEntries(p.cols.map((c) => [c, r[c]])) })),
    );
  return out;
}

const NAME: Record<PartName, string> = {
  sheet: "장부",
  items: "주문 상품 표",
  orders: "주문 표",
  people: "손님 표",
};
/** 표들의 내용을 말로 */
export const tell = (parts: readonly Part[]) =>
  parts
    .map((p) => {
      const cell = (value: Line[Col]) => (typeof value === "number" ? value : value.ko);
      const rows = p.rows.map((r) => p.cols.map((c) => cell(r[c])).join(" "));
      return `${p.title?.ko ?? NAME[p.name]} ${rows.join(", ")}`;
    })
    .join(" / ");
