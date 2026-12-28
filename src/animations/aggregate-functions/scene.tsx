"use client";

// 여러 줄에서 값 하나 (DB-002). 파랑이 지금 읽는 줄, 초록이 읽은 줄과 맞는 답, 주황이 방금 바뀐 값, 빨강이 빠진 줄과 틀린 셈, 보라가 NULL 이다.
import { Pill, ScenePlayer } from "@/components/stage";
import type { BoardRow, StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ORDERS } from "@/animations/join-pairs-rows/shop";
import { drawTable, rowsHeight, type Table } from "@/animations/join-pairs-rows/shop-actors";
import {
  RATINGS,
  TOO_HIGH,
  describe,
  prices,
  ratings,
  scenarios,
  take,
  type AggregateState,
} from "./frames";

type Of<V extends AggregateState["view"]> = Extract<AggregateState, { view: V }>;

const show = (n: number | null) => (n === null ? "NULL" : String(n));

/** 왼쪽(좁으면 위)에 주문, 오른쪽(좁으면 아래)에 셈한 값 */
function pair(
  v: StageView,
  ko: boolean,
  left: { col: string; rows: readonly BoardRow[]; note?: string },
  right: { title: string; rows: readonly BoardRow[]; slots: number },
) {
  const size = v.pick(23, 14);
  const h = rowsHeight(ORDERS.length, size);
  const low = rowsHeight(right.slots, size);
  const note = left.note ? v.pick(52, 34) : 0;
  const gap = v.pick(0, 18);
  const top = v.cy - v.pick(h + note, note + h + gap + low) / 2;
  const orders: Table = {
    key: "orders",
    title: ko ? "주문 표" : "orders",
    x: v.pick(248, v.cx),
    top: top + note,
    size,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(116, 96) },
      { label: left.col, w: v.pick(136, 104) },
    ],
    rows: left.rows,
  };
  const result: Table = {
    key: "result",
    title: right.title,
    x: v.pick(660, v.cx),
    top: v.pick(top + note + (h - low) / 2, top + note + h + gap),
    size,
    slots: right.slots,
    cols: [
      { label: ko ? "셈" : "what", w: v.pick(212, 164) },
      { label: ko ? "답" : "value", w: v.pick(196, 132) },
    ],
    rows: right.rows,
  };
  return (
    <>
      {left.note ? (
        <Pill
          x={v.pick(248, v.cx)}
          y={top + v.pick(16, 11)}
          size={v.pick(19, 13)}
          text={left.note}
          tone="focus"
        />
      ) : null}
      {drawTable(orders)}
      {drawTable(result)}
    </>
  );
}

function run(s: Of<"run">, v: StageView, ko: boolean) {
  const now = take(prices(s.read));
  const before = take(prices(Math.max(0, s.read - 1)));
  const tone = (a: number | null, b: number | null): Tone =>
    a === null ? "violet" : s.read > 0 && !s.avg && a !== b ? "focus" : "dark";
  const rows: BoardRow[] = [
    {
      key: "count",
      cells: [ko ? "줄 수" : "rows", String(now.count)],
      tone: tone(now.count, before.count),
    },
    { key: "sum", cells: [ko ? "합계" : "sum", show(now.sum)], tone: tone(now.sum, before.sum) },
    {
      key: "max",
      cells: [ko ? "가장 큰 값" : "largest", show(now.max)],
      tone: tone(now.max, before.max),
    },
  ];
  if (s.avg)
    rows.push({
      key: "avg",
      cells: [ko ? "평균" : "average", `${now.sum} / ${now.count} = ${now.sum! / now.count}`],
      tone: "done",
      lift: true,
    });
  return pair(
    v,
    ko,
    {
      col: ko ? "값" : "price",
      rows: ORDERS.map((o, i) => ({
        key: o.id,
        cells: [o.id, String(o.price)],
        tone:
          i < s.read - 1 || (i < s.read && s.avg) ? "done" : i === s.read - 1 ? "active" : "idle",
        lift: i === s.read - 1 && !s.avg,
      })),
    },
    { title: ko ? "들고 있는 값" : "what we hold", rows, slots: 4 },
  );
}

function blank(s: Of<"blank">, v: StageView, ko: boolean) {
  const t = take(ratings());
  const n = ORDERS.length;
  const at = ["table", "avg", "zero", "counts"].indexOf(s.step);
  const col = ko ? "별점" : "rating";
  const rows: BoardRow[] = [];
  if (at >= 1)
    rows.push({
      key: "avg",
      cells: [`avg(${col})`, `${t.sum} / ${t.count} = ${t.sum! / t.count}`],
      tone: "done",
      lift: at === 1,
    });
  if (at >= 2)
    rows.push({
      key: "zero",
      cells: [ko ? "합계 / 줄 수" : "sum / rows", `${t.sum} / ${n} = ${t.sum! / n}`],
      tone: "danger",
      lift: at === 2,
    });
  if (at >= 3)
    rows.push(
      { key: "some", cells: [`count(${col})`, String(t.count)], tone: "focus", lift: true },
      { key: "all", cells: ["count(*)", String(n)], tone: "focus", lift: true },
    );
  return pair(
    v,
    ko,
    {
      col,
      rows: ORDERS.map((o) => {
        const value = RATINGS[o.id];
        return {
          key: o.id,
          cells: [o.id, show(value)],
          tone: value === null ? "violet" : at >= 1 ? "done" : "idle",
          dim: value === null && at === 1,
        };
      }),
    },
    { title: ko ? "셈한 값" : "worked out", rows, slots: 4 },
  );
}

function none(s: Of<"none">, v: StageView, ko: boolean) {
  const t = take(prices().filter((p) => p > TOO_HIGH));
  const at = ["filter", "count", "null", "zero"].indexOf(s.step);
  const rows: BoardRow[] = [];
  if (at >= 1)
    rows.push({
      key: "count",
      cells: ["count(*)", String(t.count)],
      tone: at === 1 ? "focus" : "dark",
      lift: at === 1,
    });
  const price = ko ? "값" : "price";
  if (at >= 2)
    rows.push(
      { key: "sum", cells: [`sum(${price})`, show(t.sum)], tone: "violet", lift: at === 2 },
      { key: "max", cells: [`max(${price})`, show(t.max)], tone: "violet", lift: at === 2 },
    );
  if (at >= 3)
    rows.push({
      key: "zero",
      cells: [`coalesce(sum, 0)`, String(t.sum ?? 0)],
      tone: "done",
      lift: true,
    });
  return pair(
    v,
    ko,
    {
      col: price,
      note: ko ? `값 > ${TOO_HIGH} 인 주문만` : `only price > ${TOO_HIGH}`,
      rows: ORDERS.map((o) => ({
        key: o.id,
        cells: [o.id, String(o.price)],
        tone: "danger",
        dim: at > 0,
      })),
    },
    { title: ko ? "결과 한 줄의 칸들" : "cells of the one row", rows, slots: 4 },
  );
}

export function AggregateFunctionsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "여러 줄을 값 하나로" : "Many rows, one value"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "run" ? run(s, v, ko) : s.view === "blank" ? blank(s, v, ko) : none(s, v, ko)
      }
    </ScenePlayer>
  );
}
