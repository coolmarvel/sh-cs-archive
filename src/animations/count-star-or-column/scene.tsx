"use client";

// count 는 무엇을 세는가 (DB-002). 파랑이 세는 줄, 초록이 맞는 답, 빨강이 세지 않는 줄과 틀린 답, 보라가 앞에 나온 것과 같은 값이다.
import { ScenePlayer } from "@/components/stage";
import type { BoardRow, StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ORDERS, nameOf, truthWord } from "@/animations/join-pairs-rows/shop";
import { drawTable, rowsHeight, type Table } from "@/animations/join-pairs-rows/shop-actors";
import { drawPiles, type Item, type Pile } from "../group-by-piles/piles";
import {
  byName,
  countAll,
  countDistinct,
  countOf,
  describe,
  joined,
  numbers,
  oneIf,
  scenarios,
  type CountState,
} from "./frames";

type Of<V extends CountState["view"]> = Extract<CountState, { view: V }>;

/** 왼쪽(좁으면 위)에 주문 표, 오른쪽(좁으면 아래)에 세는 법과 답 */
function beside(
  v: StageView,
  ko: boolean,
  cols: Table["cols"],
  rows: readonly BoardRow[],
  answers: readonly BoardRow[],
) {
  const size = v.pick(23, 14);
  const h = rowsHeight(ORDERS.length, size);
  const low = rowsHeight(3, size);
  const gap = v.pick(0, 26);
  const top = v.cy - v.pick(h, h + gap + low) / 2;
  const width = cols.reduce((a, c) => a + c.w, 0);
  const orders: Table = {
    key: "orders",
    title: ko ? "주문 표" : "orders",
    x: v.pick(90 + width / 2, v.cx),
    top,
    size,
    cols,
    rows,
  };
  const result: Table = {
    key: "answers",
    title: ko ? "센 값" : "counts",
    x: v.pick(686, v.cx),
    top: v.pick(top + (h - low) / 2, top + h + gap),
    size,
    slots: 3,
    cols: [
      { label: ko ? "세는 법" : "how", w: v.pick(286, 208) },
      { label: ko ? "답" : "answer", w: v.pick(92, 72) },
    ],
    rows: answers,
  };
  return (
    <>
      {drawTable(orders)}
      {drawTable(result)}
    </>
  );
}

function three(s: Of<"three">, v: StageView, ko: boolean) {
  const c = ko ? "손님" : "customer";
  const seen = new Set<number>();
  const rows: BoardRow[] = ORDERS.map((o) => {
    const again = o.customer !== null && seen.has(o.customer);
    if (o.customer !== null) seen.add(o.customer);
    const skipped = s.step >= 2 && o.customer === null;
    return {
      key: o.id,
      cells: [o.id, o.customer === null ? "NULL" : String(o.customer)],
      tone:
        s.step === 0 ? "idle" : skipped ? "danger" : s.step === 3 && again ? "violet" : "active",
    };
  });
  const answers = [
    { key: "star", cells: ["count(*)", String(countAll(ORDERS))] },
    { key: "column", cells: [`count(${c})`, String(countOf(numbers()))] },
    { key: "distinct", cells: [`count(DISTINCT ${c})`, String(countDistinct(numbers()))] },
  ]
    .slice(0, s.step)
    .map((r, i): BoardRow => ({ ...r, tone: "done", lift: i === s.step - 1 }));
  return beside(
    v,
    ko,
    [
      { label: ko ? "주문" : "order", w: v.pick(130, 96) },
      { label: c, w: v.pick(160, 112) },
    ],
    rows,
    answers,
  );
}

function only(s: Of<"if">, v: StageView, ko: boolean) {
  const d = ko ? "배달" : "delivery";
  const made = s.step === "case" || s.step === "right";
  const ones = oneIf();
  const rows: BoardRow[] = ORDERS.map((o, i) => {
    const skipped = (s.step === "right" || s.step === "filter") && !o.delivery;
    return {
      key: o.id,
      cells: [
        o.id,
        truthWord(o.delivery, ko),
        ...(made ? [ones[i] === null ? "NULL" : String(ones[i])] : []),
      ],
      tone: s.step === "table" || s.step === "case" ? "idle" : skipped ? "danger" : "active",
    };
  });
  const wrong: BoardRow = {
    key: "wrong",
    cells: [`count(${d})`, String(countOf(ORDERS.map((o) => o.delivery)))],
    tone: "danger",
    lift: s.step === "wrong",
  };
  const right: BoardRow = {
    key: "right",
    cells: ["count(CASE ... END)", String(countOf(ones))],
    tone: "done",
    lift: s.step === "right",
  };
  const filter: BoardRow = {
    key: "filter",
    cells: ["count(*) FILTER ...", String(ORDERS.filter((o) => o.delivery).length)],
    tone: "done",
    lift: true,
  };
  const at = ["table", "wrong", "case", "right", "filter"].indexOf(s.step);
  return beside(
    v,
    ko,
    [
      { label: ko ? "주문" : "order", w: v.pick(86, 80) },
      { label: d, w: v.pick(110, 88) },
      ...(made ? [{ label: "CASE ... END", w: v.pick(152, 120) }] : []),
    ],
    rows,
    [...(at >= 1 ? [wrong] : []), ...(at >= 3 ? [right] : []), ...(at >= 4 ? [filter] : [])],
  );
}

function empty(s: Of<"empty">, v: StageView, ko: boolean) {
  const rows = joined();
  const id = (r: (typeof rows)[number]) => `${r.left!.id}${r.right?.id ?? "-"}`;
  const items: Item[] = rows.map((r) => ({
    id: id(r),
    label: r.right?.id ?? "NULL",
    sub: nameOf(r.left!, ko),
    tone:
      s.step === "joined"
        ? "idle"
        : s.step === "column" && !r.right
          ? "danger"
          : s.step === "grouped"
            ? "teal"
            : "active",
  }));
  const counted = s.step === "star" || s.step === "column";
  const piles: Pile[] =
    s.step === "joined"
      ? []
      : byName().map((g) => {
          const n = s.step === "star" ? countAll(g.rows) : countOf(g.rows.map((r) => r.right));
          const bad = s.step === "star" && !g.rows[0].right;
          return {
            key: String(g.key[0]),
            label: nameOf(g.rows[0].left!, ko),
            items: g.rows.map(id),
            foot: counted
              ? {
                  label: ko ? `${n}건` : n === 1 ? "1 order" : `${n} orders`,
                  sub: s.step === "star" ? "count(*)" : ko ? "count(주문)" : "count(o.id)",
                  tone: bad ? "danger" : "done",
                  lift: true,
                }
              : undefined,
          };
        });
  return drawPiles({ v, items, piles, slots: 3 });
}

export function CountStarOrColumnScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "count 는 무엇을 세나" : "What does count count?"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "three" ? three(s, v, ko) : s.view === "if" ? only(s, v, ko) : empty(s, v, ko)
      }
    </ScenePlayer>
  );
}
