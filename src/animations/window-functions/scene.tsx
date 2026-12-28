"use client";

// 윈도 함수 (DB-002). 주황이 지금 셈하는 줄, 파랑이 함께 내다보는 줄, 초록이 셈을 마친 줄, 빨강이 버리는 줄, 청록이 무리에 담긴 줄이다.
import { Pill, ScenePlayer } from "@/components/stage";
import type { BoardRow, StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ORDERS } from "@/animations/join-pairs-rows/shop";
import { drawTable, rowsHeight, type Table } from "@/animations/join-pairs-rows/shop-actors";
import { customerText, groupBy, sumPrice } from "../group-by-piles/groups";
import { drawPiles, type Item, type Pile } from "../group-by-piles/piles";
import {
  besideTotals,
  describe,
  ranked,
  running,
  sameGroup,
  scenarios,
  upTo,
  type WindowState,
} from "./frames";

type Of<V extends WindowState["view"]> = Extract<WindowState, { view: V }>;

function beside(s: Of<"beside">, v: StageView, ko: boolean) {
  const size = v.pick(22, 14);
  const h = rowsHeight(ORDERS.length, size);
  const low = rowsHeight(3, size);
  const gap = v.pick(0, 26);
  const top = v.cy - v.pick(h, h + gap + low) / 2;
  const added = s.step === "over" || s.step === "look" || s.step === "all";
  const totals = besideTotals();
  const seen = s.step === "look" ? sameGroup(ORDERS[0]) : [];
  const rows: BoardRow[] = ORDERS.map((o, i) => {
    const shown = s.step === "all" || (s.step === "look" && i === 0);
    return {
      key: o.id,
      cells: [
        o.id,
        customerText(o.customer),
        String(o.price),
        ...(added ? [shown ? String(totals[i]) : ""] : []),
      ],
      tone:
        s.step === "all"
          ? "done"
          : s.step === "look" && i === 0
            ? "focus"
            : seen.includes(o)
              ? "active"
              : "idle",
      lift: s.step === "look" && i === 0,
    };
  });
  const cols = [
    { label: ko ? "주문" : "order", w: v.pick(90, 74) },
    { label: ko ? "손님" : "customer", w: v.pick(110, 88) },
    { label: ko ? "값" : "price", w: v.pick(84, 64) },
    ...(added ? [{ label: ko ? "합계" : "total", w: v.pick(100, 76) }] : []),
  ];
  const width = cols.reduce((a, c) => a + c.w, 0);
  const orders: Table = {
    key: "orders",
    title: ko ? "주문 표" : "orders",
    x: v.pick(150 + width / 2, v.cx),
    top,
    size,
    cols,
    rows,
  };
  const grouped: Table = {
    key: "grouped",
    title: "GROUP BY",
    x: v.pick(712, v.cx),
    top: v.pick(top + (h - low) / 2, top + h + gap),
    size,
    slots: 3,
    cols: [
      { label: ko ? "손님" : "customer", w: v.pick(120, 104) },
      { label: ko ? "합계" : "total", w: v.pick(110, 92) },
    ],
    rows:
      s.step === "rows"
        ? []
        : groupBy(ORDERS, (o) => [o.customer]).map((g) => ({
            key: `g${g.key[0]}`,
            cells: [customerText(g.key[0]), String(sumPrice(g.rows))],
            tone: s.step === "group" ? "done" : "dark",
            lift: s.step === "group",
          })),
  };
  return (
    <>
      {drawTable(orders)}
      {drawTable(grouped)}
    </>
  );
}

function pileUp(s: Of<"running">, v: StageView, ko: boolean) {
  const size = v.pick(25, 15);
  const h = rowsHeight(ORDERS.length, size);
  const note = v.pick(62, 44);
  const top = v.cy - (h + note) / 2;
  const now = s.done - 1;
  const sums = running();
  const table: Table = {
    key: "running",
    title: ko ? "주문 표" : "orders",
    x: v.cx,
    top: top + note,
    size,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(130, 80) },
      { label: ko ? "값" : "price", w: v.pick(120, 72) },
      { label: ko ? "쌓인 합" : "running total", w: v.pick(330, 190) },
    ],
    rows: ORDERS.map((o, i) => ({
      key: o.id,
      cells: [
        o.id,
        String(o.price),
        i > now
          ? ""
          : i === now && now > 0
            ? `${upTo(i)
                .map((x) => x.price)
                .join(" + ")} = ${sums[i]}`
            : String(sums[i]),
      ],
      tone: i === now ? "focus" : i < now ? "active" : "idle",
      lift: i === now,
    })),
  };
  return (
    <>
      <Pill
        x={v.cx}
        y={top + v.pick(18, 13)}
        size={v.pick(20, 13)}
        text={ko ? "sum(값) OVER (ORDER BY 주문)" : "sum(price) OVER (ORDER BY id)"}
        tone="focus"
      />
      {drawTable(table)}
    </>
  );
}

function topOne(s: Of<"top">, v: StageView, ko: boolean) {
  const groups = ranked();
  const place = new Map(groups.flatMap((g) => g.rows.map((o, i) => [o.id, i + 1] as const)));
  const items: Item[] = ORDERS.map((o) => {
    const n = place.get(o.id)!;
    const kept = s.step === "kept" && n === 1;
    const cut = s.step === "kept" && n > 1;
    const price = ko ? `값 ${o.price}` : `price ${o.price}`;
    return {
      id: o.id,
      label: s.step === "numbered" || s.step === "kept" ? `${o.id} #${n}` : o.id,
      sub: price,
      tone:
        s.step === "rows"
          ? "idle"
          : s.step === "sorted"
            ? "teal"
            : s.step === "numbered"
              ? "focus"
              : kept
                ? "done"
                : "danger",
      lift: s.step === "numbered" || kept,
      dim: cut,
    };
  });
  const piles: Pile[] =
    s.step === "rows"
      ? []
      : groups.map((g) => ({
          key: String(g.key[0]),
          label: ko
            ? `손님 ${customerText(g.key[0])}`
            : v.pick(`customer ${customerText(g.key[0])}`, `cust. ${customerText(g.key[0])}`),
          items: g.rows.map((o) => o.id),
        }));
  return drawPiles({ v, items, piles, slots: 3, foot: false });
}

export function WindowFunctionsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "줄을 남긴 채 셈하기" : "Working out values without losing rows"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "beside"
          ? beside(s, v, ko)
          : s.view === "running"
            ? pileUp(s, v, ko)
            : topOne(s, v, ko)
      }
    </ScenePlayer>
  );
}
