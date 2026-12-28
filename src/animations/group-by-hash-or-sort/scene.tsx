"use client";

// 묶는 두 방법 (DB-002). 파랑이 지금 읽는 주문, 회색이 아직 읽지 않은 주문, 흐린 회색이 읽고 버린 주문, 청록이 들고 있는 합계, 주황이 방금 바뀐 합계와 무리의 수, 초록이 내보낸 줄과 가장 빠른 방법, 남색이 이름표, 점선이 빈자리다.
import { Block, Pill, Say, ScenePlayer, spread } from "@/components/stage";
import type { BoardRow, StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ORDERS, type Order } from "@/animations/join-pairs-rows/shop";
import {
  drawTable,
  link,
  rowsHeight,
  tableBox,
  type Table,
} from "@/animations/join-pairs-rows/shop-actors";
import {
  IN_ORDER,
  TIMES,
  WAYS,
  describe,
  faster,
  hashAfter,
  scenarios,
  sortAfter,
  type GroupingState,
  type Total,
} from "./frames";

type Of<V extends GroupingState["view"]> = Extract<GroupingState, { view: V }>;

const customerOf = (n: number | null) => (n === null ? "NULL" : String(n));

/** 왼쪽의 주문 표. 두 방법이 같은 자리에서 읽는다 */
function orderTable(
  rows: readonly Order[],
  read: number,
  title: string,
  v: StageView,
  ko: boolean,
): Table {
  const size = v.pick(23, 14);
  return {
    key: "orders",
    title,
    x: v.pick(270, 98),
    top: v.cy - rowsHeight(4, size) / 2,
    size,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(92, 50) },
      { label: ko ? "손님" : "cust.", w: v.pick(108, 60) },
      { label: ko ? "값" : "price", w: v.pick(92, 50) },
    ],
    rows: rows.map((o, i) => ({
      key: o.id,
      cells: [o.id, customerOf(o.customer), String(o.price)],
      tone: i === read - 1 ? "active" : "idle",
      lift: i === read - 1,
      dim: i < read - 1,
    })),
  };
}

const sumCols = (v: StageView, ko: boolean) => [
  { label: ko ? "손님" : "cust.", w: v.pick(130, 66) },
  { label: ko ? "합계" : "sum", w: v.pick(130, 66) },
];

const sumRow = (t: Total, more: Partial<BoardRow>): BoardRow => ({
  key: customerOf(t.customer),
  cells: [customerOf(t.customer), String(t.sum)],
  ...more,
});

function hash(s: Of<"hash">, v: StageView, ko: boolean) {
  const size = v.pick(23, 14);
  const { totals, hit } = hashAfter(s.read);
  const orders = orderTable(
    ORDERS,
    s.done ? ORDERS.length + 1 : s.read,
    ko ? "주문(적힌 차례)" : "orders as written",
    v,
    ko,
  );
  const held: Table = {
    key: "totals",
    title: ko ? "메모리의 표" : "table in memory",
    x: v.pick(690, 302),
    top: v.cy - rowsHeight(3, size) / 2,
    size,
    slots: 3,
    cols: sumCols(v, ko),
    rows: totals.map((t, i) =>
      sumRow(t, {
        tone: s.done ? "done" : i === hit ? "focus" : "teal",
        lift: s.done || i === hit,
      }),
    ),
  };
  return (
    <>
      {drawTable(orders)}
      {drawTable(held)}
      {s.read && !s.done ? link(v, "to", orders, s.read - 1, held, hit, "active") : null}
    </>
  );
}

function sort(s: Of<"sort">, v: StageView, ko: boolean) {
  const size = v.pick(23, 14);
  const { holding, out, pushed } = sortAfter(s.read);
  const over = s.read > IN_ORDER.length;
  const orders = orderTable(
    s.sorted ? IN_ORDER : ORDERS,
    s.read,
    s.sorted
      ? ko
        ? "주문(번호 차례)"
        : "orders by customer"
      : ko
        ? "주문(적힌 차례)"
        : "orders as written",
    v,
    ko,
  );
  const gap = v.pick(22, 22);
  const top = v.cy - (rowsHeight(1, size) + gap + rowsHeight(3, size)) / 2;
  const right = { x: v.pick(690, 302), size, cols: sumCols(v, ko) };
  const hold: Table = {
    ...right,
    key: "hold",
    title: ko ? "들고 있는 합계" : "the sum we hold",
    top,
    slots: 1,
    rows: holding ? [sumRow(holding, { tone: "focus", lift: true })] : [],
  };
  const sent: Table = {
    ...right,
    key: "sent",
    title: ko ? "내보낸 줄" : "rows sent out",
    top: top + rowsHeight(1, size) + gap,
    slots: 3,
    rows: out.map((t, i) => sumRow(t, { tone: "done", lift: pushed && i === out.length - 1 })),
  };
  return (
    <>
      {drawTable(orders)}
      {drawTable(hold)}
      {drawTable(sent)}
      {s.read && !over ? link(v, "to", orders, s.read - 1, hold, 0, "active") : null}
    </>
  );
}

function time(s: Of<"time">, v: StageView, ko: boolean) {
  const nameW = v.pick(170, 104);
  const room = v.pick(500, 170);
  const h = v.pick(72, 56);
  const step = h + v.pick(28, 22);
  const gap = v.pick(20, 12);
  const left = v.cx - (nameW + gap + room + v.pick(70, 42)) / 2;
  const barX = left + nameW + gap;
  const y = (i: number) => spread(v.cy + v.pick(34, 28), WAYS.length, step, i);
  const t = s.groups ? TIMES[s.groups] : undefined;
  const best = s.groups ? faster(s.groups) : undefined;
  const longest = Math.max(...Object.values(TIMES).flatMap((x) => [x.hash, x.sort]));
  const count = (n: number) => (ko && n >= 10_000 ? `${n / 10_000}만 ` : n.toLocaleString("en-US"));
  return (
    <>
      <Pill
        key="groups"
        x={v.cx}
        y={y(0) - h / 2 - v.pick(50, 40)}
        size={v.pick(22, 15)}
        text={
          s.groups
            ? ko
              ? `무리 ${count(s.groups)}개`
              : `${count(s.groups)} groups`
            : ko
              ? "무리 몇 개?"
              : "how many groups?"
        }
        tone={s.groups ? "focus" : "idle"}
      />
      {WAYS.map((w, i) => {
        const len = t ? (t[w] / longest) * room : room;
        return [
          <Block
            key={`${w}-name`}
            x={left + nameW / 2}
            y={y(i)}
            w={nameW}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(21, 14)}
            mono={false}
            label={w === "hash" ? (ko ? "해시로" : "hashing") : ko ? "정렬해서" : "sorting"}
            tone="dark"
          />,
          <Block
            key={`${w}-bar`}
            x={barX + len / 2}
            y={y(i)}
            w={len}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(20, 14)}
            mono={false}
            label={t ? undefined : "?"}
            tone={t ? (w === best ? "done" : "idle") : "ghost"}
          />,
          t ? (
            <Say
              key={`${w}-time`}
              x={barX + len + v.pick(24, 13)}
              y={y(i)}
              size={v.pick(20, 14)}
              anchor="start"
              text={`${t[w]}ms`}
              tone={w === best ? "done" : "idle"}
            />
          ) : null,
        ];
      })}
    </>
  );
}

export function GroupByHashOrSortScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "주문 넷을 두 방법으로 묶기" : "Grouping four orders in two ways"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "hash" ? hash(s, v, ko) : s.view === "sort" ? sort(s, v, ko) : time(s, v, ko)
      }
    </ScenePlayer>
  );
}
