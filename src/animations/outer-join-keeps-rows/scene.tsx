"use client";

// 짝이 없는 줄도 남기기 (DB-001). 초록이 짝이 된 줄, 보라가 짝이 없지만 NULL 을 채워 남긴 줄, 빨강이 짝이 없어 빠진 줄이다.
import { Block, Pill, Say, ScenePlayer, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { CUSTOMERS, ORDERS, nameOf, sameCustomer } from "../join-pairs-rows/shop";
import { drawTable, link, rowsHeight, type Table } from "../join-pairs-rows/shop-actors";
import { KEEPS, alone, describe, rowsOf, scenarios, type Keep, type OuterState } from "./frames";

type Of<V extends OuterState["view"]> = Extract<OuterState, { view: V }>;

const WORD: Record<Keep, string> = {
  inner: "JOIN",
  left: "LEFT JOIN",
  right: "RIGHT JOIN",
  full: "FULL JOIN",
};

function tables(s: Of<"tables">, v: StageView, ko: boolean) {
  const size = v.pick(23, 13);
  const ordersLeft = s.left === "orders";
  const keepOrders = s.keep === "full" || (ordersLeft ? s.keep === "left" : s.keep === "right");
  const keepCustomers = s.keep === "full" || (ordersLeft ? s.keep === "right" : s.keep === "left");
  const rows = rowsOf(s.left, s.keep);
  const shown = rows.filter((r) => !s.onlyAlone || alone(r));
  const tall = rowsHeight(4, size);
  const pillGap = v.pick(56, 38);
  const block = v.pick(rowsHeight(5, size), tall + 20 + rowsHeight(5, size));
  const top = v.cy - (block + pillGap) / 2 + pillGap;
  const xLeft = v.pick(172, 98);
  const xRight = v.pick(480, 302);
  const alone1 = (kept: boolean): Tone => (kept ? "violet" : "danger");
  const orders: Table = {
    key: "orders",
    title: ko ? "주문 표" : "orders",
    x: ordersLeft ? xLeft : xRight,
    top,
    size,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(92, 62) },
      { label: ko ? "손님" : "customer", w: v.pick(118, 78) },
    ],
    rows: ORDERS.map((o) => {
      const has = CUSTOMERS.some((c) => sameCustomer(o, c));
      return {
        key: o.id,
        cells: [o.id, o.customer === null ? "NULL" : String(o.customer)],
        tone: has ? "done" : alone1(keepOrders),
        lift: !has && s.point === (keepOrders ? "kept" : "dropped"),
        dim: has && s.onlyAlone,
      };
    }),
  };
  const customers: Table = {
    key: "customers",
    title: ko ? "손님 표" : "customers",
    x: ordersLeft ? xRight : xLeft,
    top,
    size,
    cols: [
      { label: ko ? "번호" : "number", w: v.pick(92, 68) },
      { label: ko ? "이름" : "name", w: v.pick(118, 72) },
    ],
    rows: CUSTOMERS.map((c) => {
      const has = ORDERS.some((o) => sameCustomer(o, c));
      return {
        key: String(c.id),
        cells: [String(c.id), nameOf(c, ko)],
        tone: has ? "done" : alone1(keepCustomers),
        lift: !has && s.point === (keepCustomers ? "kept" : "dropped"),
        dim: has && s.onlyAlone,
      };
    }),
  };
  const result: Table = {
    key: "result",
    title: ko ? "결과" : "result",
    x: v.pick(788, v.cx),
    top: v.pick(top, top + tall + 20),
    size,
    slots: 5,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(92, 72) },
      { label: ko ? "이름" : "name", w: v.pick(118, 88) },
    ],
    rows: shown.map((r) => {
      const c = CUSTOMERS.find((x) => x.id === r.customer);
      return {
        key: `${r.order}-${r.customer}`,
        cells: [r.order ?? "NULL", c ? nameOf(c, ko) : "NULL"],
        tone: alone(r) ? "violet" : "done",
        lift: alone(r) && s.point === "kept",
      };
    }),
  };
  const [a, b] = ordersLeft ? [orders, customers] : [customers, orders];
  return (
    <>
      <Pill
        key="word"
        x={v.cx}
        y={top - pillGap + v.pick(12, 8)}
        size={v.pick(20, 14)}
        text={s.onlyAlone ? `${WORD[s.keep]} + IS NULL` : WORD[s.keep]}
        tone="focus"
        mono
      />
      {drawTable(orders)}
      {drawTable(customers)}
      {drawTable(result)}
      {s.onlyAlone
        ? null
        : ORDERS.map((o, i) =>
            CUSTOMERS.map((c, j) =>
              sameCustomer(o, c)
                ? link(v, `w${o.id}`, a, ordersLeft ? i : j, b, ordersLeft ? j : i, "done")
                : null,
            ),
          )}
    </>
  );
}

function counts(v: StageView, ko: boolean) {
  const cell = v.pick(74, 42);
  const gap = v.pick(12, 7);
  const h = v.pick(62, 52);
  const step = h + v.pick(28, 26);
  const nameW = v.pick(190, 92);
  const width = nameW + 5 * (cell + gap) + v.pick(70, 30);
  const left = v.cx - width / 2;
  return (
    <>
      {KEEPS.map((k, r) => {
        const rows = rowsOf("orders", k);
        const y = spread(v.cy, KEEPS.length, step, r);
        return [
          <Say
            key={`n${k}`}
            x={left}
            y={y}
            anchor="start"
            size={v.pick(23, 14)}
            text={WORD[k]}
            mono
          />,
          ...rows.map((row, i) => {
            const c = CUSTOMERS.find((x) => x.id === row.customer);
            return (
              <Block
                key={`${k}${i}`}
                x={left + nameW + cell / 2 + i * (cell + gap)}
                y={y}
                w={cell}
                h={h}
                depth={v.pick(7, 4)}
                size={v.pick(20, 13)}
                mono={false}
                label={row.order ?? "NULL"}
                sub={c ? nameOf(c, ko) : "NULL"}
                tone={alone(row) ? "violet" : "done"}
              />
            );
          }),
          <Say
            key={`c${k}`}
            x={left + width}
            y={y}
            anchor="end"
            size={v.pick(23, 14)}
            text={ko ? `${rows.length}줄` : `${rows.length}`}
            tone="focus"
          />,
        ];
      })}
    </>
  );
}

export function OuterJoinKeepsRowsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "짝이 없는 줄을 남기거나 빼기" : "Keeping or dropping rows without a partner"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "tables" ? tables(s, v, ko) : counts(v, ko))}
    </ScenePlayer>
  );
}
