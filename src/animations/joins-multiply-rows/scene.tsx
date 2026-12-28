"use client";

// 조인하면 합계가 커지는 까닭 (DB-001). 파랑이 주문, 청록이 쿠폰, 초록이 이어진 줄과 맞는 합, 주황이 방금 생긴 줄, 빨강이 틀린 합이다.
import { Pill, ScenePlayer } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { CUSTOMERS, ORDERS, nameOf } from "../join-pairs-rows/shop";
import { drawTable, link, rowsHeight, tableBox, type Table } from "../join-pairs-rows/shop-actors";
import {
  COUPONS,
  couponsOf,
  describe,
  lines,
  scenarios,
  spentBy,
  sumOf,
  type MultiplyState,
} from "./frames";

type Of<V extends MultiplyState["view"]> = Extract<MultiplyState, { view: V }>;

function pairs(s: Of<"pairs">, v: StageView, ko: boolean) {
  const size = v.pick(24, 14);
  const who = CUSTOMERS.find((c) => c.id === s.who)!;
  const mine = ORDERS.filter((o) => o.customer === s.who);
  const cards = COUPONS.filter((k) => k.customer === s.who);
  const all = lines(s.both).filter((r) => r.customer === who);
  const rows = all.slice(0, s.made);
  // 방금 생긴 줄: 마지막 주문의 줄들
  const last = rows[rows.length - 1]?.order;
  const tall = rowsHeight(4, size);
  const small = rowsHeight(2, size);
  const foot = v.pick(70, 48);
  const total = v.pick(tall, small + 22 + tall) + foot;
  const top = v.cy - total / 2;
  const midTop = v.pick(top + (tall - small) / 2, top);
  const price = ko ? "값" : "price";
  const orders: Table = {
    key: "orders",
    title: ko ? `${nameOf(who, ko)}의 주문` : `${nameOf(who, ko)}'s orders`,
    x: s.both ? v.pick(166, 92) : v.pick(220, v.cx),
    top: midTop,
    size,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(88, 60) },
      { label: price, w: v.pick(88, 56) },
    ],
    rows: mine.map((o) => ({
      key: o.id,
      cells: [o.id, String(o.price)],
      tone: "active",
      lift: s.made > 0 && !s.summed && o === last,
    })),
  };
  const coupons: Table = {
    key: "coupons",
    title: ko ? `${nameOf(who, ko)}의 쿠폰` : `${nameOf(who, ko)}'s coupons`,
    x: v.pick(430, 308),
    top: midTop,
    size,
    cols: [{ label: ko ? "쿠폰" : "coupon", w: v.pick(120, 96) }],
    rows: cards.map((k) => ({ key: k.id, cells: [k.id], tone: "teal" })),
  };
  const result: Table = {
    key: "result",
    title: ko ? "이은 결과" : "joined",
    x: s.both ? v.pick(748, v.cx) : v.pick(680, v.cx),
    top: v.pick(top, top + small + 22),
    size,
    slots: 4,
    cols: [
      { label: ko ? "이름" : "name", w: v.pick(96, 68) },
      { label: ko ? "주문" : "order", w: v.pick(84, 60) },
      { label: price, w: v.pick(84, 60) },
      ...(s.both ? [{ label: ko ? "쿠폰" : "coupon", w: v.pick(88, 66) }] : []),
    ],
    rows: rows.map((r) => ({
      key: `${r.order.id}${r.coupon?.id ?? ""}`,
      cells: [
        nameOf(who, ko),
        r.order.id,
        String(r.order.price),
        ...(s.both ? [r.coupon!.id] : []),
      ],
      tone: !s.summed && r.order === last ? "focus" : "done",
    })),
  };
  const sum = sumOf(all, s.who);
  const right = sum === spentBy(s.who);
  const text = `${all.map((r) => r.order.price).join(" + ")}${all.length > 1 ? ` = ${sum}` : ""}`;
  return (
    <>
      {drawTable(orders)}
      {s.both ? drawTable(coupons) : null}
      {drawTable(result)}
      {s.both && s.made
        ? rows.map((r) =>
            link(
              v,
              `w${r.order.id}${r.coupon!.id}`,
              orders,
              mine.indexOf(r.order),
              coupons,
              cards.indexOf(r.coupon!),
              !s.summed && r.order === last ? "focus" : "done",
            ),
          )
        : null}
      <Pill
        key="sum"
        x={result.x}
        y={tableBox(result).bottom + v.pick(44, 30)}
        size={v.pick(21, 14)}
        text={
          s.summed
            ? `${ko ? "합계" : "sum"} ${text}`
            : ko
              ? `${rows.length}줄`
              : `${rows.length} ${rows.length === 1 ? "row" : "rows"}`
        }
        tone={s.summed ? (right ? "done" : "danger") : "idle"}
      />
    </>
  );
}

function grouped(s: Of<"grouped">, v: StageView, ko: boolean) {
  const size = v.pick(22, 13);
  const order = ["raw", "orders", "coupons", "joined"];
  const at = order.indexOf(s.step);
  const tall = rowsHeight(3, size);
  const short = rowsHeight(2, size);
  const gap = v.pick(30, 18);
  const top = v.cy - (tall + gap + short) / 2;
  const ordersNow = at >= 1;
  const couponsNow = at >= 2;
  const joined = at >= 3;
  const known = ORDERS.filter((o) => o.customer !== null);
  const ids = [1, 2] as const;
  const no = ko ? "손님" : "cust.";
  const xs = v.pick([250, 710], [102, 298]);
  const cols = (second: string, third?: string) => [
    { label: no, w: v.pick(96, 56) },
    { label: second, w: v.pick(110, third ? 60 : 84) },
    ...(third ? [{ label: third, w: v.pick(96, 54) }] : []),
  ];
  const orders: Table = {
    key: "o",
    title: ko ? "주문 표" : "orders",
    x: xs[0],
    top,
    size,
    cols: cols(ko ? "주문" : "order", ko ? "값" : "price"),
    rows: known.map((o) => ({
      key: o.id,
      cells: [String(o.customer), o.id, String(o.price)],
      tone: "active",
      dim: ordersNow,
    })),
  };
  const coupons: Table = {
    key: "k",
    title: ko ? "쿠폰 표" : "coupons",
    x: xs[1],
    top,
    size,
    cols: cols(ko ? "쿠폰" : "coupon"),
    rows: COUPONS.map((k) => ({
      key: k.id,
      cells: [String(k.customer), k.id],
      tone: "teal",
      dim: couponsNow,
    })),
  };
  const low = top + tall + gap;
  const spent: Table = {
    key: "spent",
    title: ko ? "손님별 합계" : "sum by customer",
    x: xs[0],
    top: low,
    size,
    slots: 2,
    cols: cols(ko ? "합계" : "sum"),
    rows: ordersNow
      ? ids.map((id) => ({
          key: `s${id}`,
          cells: [String(id), String(spentBy(id))],
          tone: s.step === "orders" ? "focus" : "active",
        }))
      : [],
  };
  const count: Table = {
    key: "count",
    title: ko ? "손님별 장수" : "count by customer",
    x: xs[1],
    top: low,
    size,
    slots: 2,
    cols: cols(ko ? "장수" : "count"),
    rows: couponsNow
      ? ids.map((id) => ({
          key: `c${id}`,
          cells: [String(id), String(couponsOf(id))],
          tone: s.step === "coupons" ? "focus" : "teal",
        }))
      : [],
  };
  if (joined) {
    const result: Table = {
      key: "joined",
      title: ko ? "이은 결과" : "joined",
      x: v.cx,
      top: low,
      size,
      slots: 2,
      cols: [
        { label: ko ? "이름" : "name", w: v.pick(120, 88) },
        { label: ko ? "합계" : "sum", w: v.pick(110, 80) },
        { label: ko ? "장수" : "count", w: v.pick(110, 80) },
      ],
      rows: ids.map((id) => ({
        key: `j${id}`,
        cells: [
          nameOf(
            CUSTOMERS.find((c) => c.id === id)!,
            ko,
          ),
          String(spentBy(id)),
          String(couponsOf(id)),
        ],
        tone: "done",
        lift: true,
      })),
    };
    const s2 = { ...spent, top: top + (tall - short) / 2 };
    const c2 = { ...count, top: top + (tall - short) / 2 };
    return (
      <>
        {drawTable(s2)}
        {drawTable(c2)}
        {ids.map((id, i) => link(v, `j${id}`, s2, i, c2, i, "done"))}
        {drawTable(result)}
      </>
    );
  }
  return (
    <>
      {drawTable(orders)}
      {drawTable(coupons)}
      {drawTable(spent)}
      {drawTable(count)}
    </>
  );
}

export function JoinsMultiplyRowsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "표를 더 이으면 합계가 달라진다" : "One more table, and the sum changes"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "pairs" ? pairs(s, v, ko) : grouped(s, v, ko))}
    </ScenePlayer>
  );
}
