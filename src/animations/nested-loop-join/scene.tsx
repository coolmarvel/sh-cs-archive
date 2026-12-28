"use client";

// 중첩 루프 조인 (DB-010). 파랑이 지금 든 바깥 줄, 초록이 짝이 된 줄, 회색이 짝이 아닌 줄과 아직 보지 않은 줄, 빨강이 짝이 없는 줄, 보라가 색인, 주황이 일한 횟수다.
import { Block, Pill, Say, ScenePlayer, Wire, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { CUSTOMERS, ORDERS, nameOf } from "../join-pairs-rows/shop";
import { drawTable, rowsHeight, tableBox, type Table } from "../join-pairs-rows/shop-actors";
import {
  WANTED,
  describe,
  outerRows,
  partnerOf,
  rowsUpTo,
  scenarios,
  workUpTo,
  type LoopState,
} from "./frames";

type Of<V extends LoopState["view"]> = Extract<LoopState, { view: V }>;

function walk(s: Of<"walk">, v: StageView, ko: boolean) {
  const size = v.pick(24, 14);
  const now = s.at >= 0 ? ORDERS[s.at] : undefined;
  const hit = now ? partnerOf(now) : -1;
  const ended = s.at < 0 && s.seen === ORDERS.length;
  const met = new Set(ORDERS.slice(0, s.seen).map(partnerOf));
  const tall = rowsHeight(ORDERS.length, size);
  const bar = v.pick(30, 24);
  const gap = v.pick(46, 34);
  const top = v.cy - (tall + gap + bar) / 2;
  const orders: Table = {
    key: "orders",
    title: ko ? "바깥: 주문" : "outer: orders",
    x: v.pick(230, 88),
    top,
    size,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(96, 58) },
      { label: ko ? "손님" : "customer", w: v.pick(120, 78) },
    ],
    rows: ORDERS.map((o, i) => {
      const paired = partnerOf(o) >= 0;
      const tone: Tone =
        i === s.at
          ? paired
            ? "active"
            : "danger"
          : i < s.seen
            ? paired
              ? "done"
              : "danger"
            : "idle";
      return {
        key: o.id,
        cells: [o.id, o.customer === null ? "NULL" : String(o.customer)],
        tone,
        lift: i === s.at,
      };
    }),
  };
  const customers: Table = {
    key: "customers",
    title: ko ? "안쪽: 손님" : "inner: customers",
    x: v.pick(730, 316),
    top,
    size,
    cols: [
      { label: ko ? "번호" : "number", w: v.pick(96, 64) },
      { label: ko ? "이름" : "name", w: v.pick(120, 68) },
    ],
    rows: CUSTOMERS.map((c, i) => ({
      key: String(c.id),
      cells: [String(c.id), nameOf(c, ko)],
      tone: (now ? i === hit : ended && met.has(i)) ? "done" : "idle",
      lift: i === hit,
      dim: s.by === "index" && !!now && i !== hit,
    })),
  };
  const from = tableBox(orders);
  const to = tableBox(customers);
  const work = workUpTo(s.seen, s.by);
  const rows = rowsUpTo(s.seen).length;
  const index = { x: (from.right + to.left) / 2 + v.pick(4, 3), w: v.pick(110, 56) };
  const indexY = to.rowY(1);
  const start = { x: from.right + v.pick(12, 9), y: from.rowY(Math.max(s.at, 0)) };
  const words =
    s.by === "scan"
      ? ko
        ? `견준 횟수 ${work}번`
        : `${work} ${work === 1 ? "comparison" : "comparisons"}`
      : ko
        ? `찾은 횟수 ${work}번`
        : `${work} ${work === 1 ? "lookup" : "lookups"}`;
  return (
    <>
      {drawTable(orders)}
      {drawTable(customers)}
      {s.by === "scan" && now
        ? CUSTOMERS.map((c, i) => (
            <Wire
              key={`w${c.id}`}
              from={start}
              to={{ x: to.left - v.pick(6, 4), y: to.rowY(i) }}
              tone={i === hit ? "done" : "idle"}
              active={i === hit}
              arrow
            />
          ))
        : null}
      {s.by === "index" && now && hit >= 0
        ? [
            <Wire
              key="ask"
              from={start}
              to={{ x: index.x - index.w / 2 - v.pick(5, 3), y: indexY }}
              tone="active"
              active
              arrow
            />,
            <Wire
              key="go"
              from={{ x: index.x + index.w / 2 + v.pick(12, 7), y: indexY }}
              to={{ x: to.left - v.pick(5, 3), y: to.rowY(hit) }}
              tone="done"
              active
              arrow
            />,
          ]
        : null}
      {s.by === "index" ? (
        <Block
          key="index"
          x={index.x}
          y={indexY}
          w={index.w}
          h={v.pick(84, 54)}
          depth={v.pick(9, 5)}
          size={v.pick(24, 15)}
          mono={false}
          label={ko ? "색인" : "index"}
          tone="violet"
          lift={!!now && hit >= 0}
        />
      ) : null}
      {s.by === "index" && now && hit < 0 ? (
        <Pill
          key="skip"
          x={(from.right + to.left) / 2 + v.pick(4, 3)}
          y={from.rowY(s.at)}
          size={v.pick(17, 12)}
          text={ko ? "묻지 않음" : "not asked"}
          tone="danger"
        />
      ) : null}
      <Pill
        key="work"
        x={v.cx - v.pick(130, 82)}
        y={top + tall + gap + bar / 2}
        size={v.pick(20, 14)}
        text={words}
        tone="focus"
      />
      <Pill
        key="rows"
        x={v.cx + v.pick(130, 90)}
        y={top + tall + gap + bar / 2}
        size={v.pick(20, 14)}
        text={ko ? `나온 줄 ${rows}` : `${rows} ${rows === 1 ? "row" : "rows"} out`}
        tone={rows ? "done" : "idle"}
      />
    </>
  );
}

function sides(s: Of<"sides">, v: StageView, ko: boolean) {
  const h = v.pick(52, 38);
  const step = h + v.pick(16, 11);
  const outerW = v.pick(150, 112);
  const innerW = v.pick(130, 112);
  const reach = v.pick(120, 96);
  const w = outerW + reach + innerW;
  const wanted = ORDERS.findIndex((o) => o.id === WANTED);
  const panel = (outer: "orders" | "customers", n: number) => {
    const cx = v.pick(n ? 712 : 248, v.cx);
    const cy = v.pick(v.cy, v.cy + (n ? 112 : -106));
    const on = s.shown > n;
    const x = cx - w / 2 + outerW / 2;
    const inner = cx + w / 2 - innerW / 2;
    const searches = outerRows(outer, s.big);
    const blocks: { key: string; label: string; tone: Tone; hit: boolean }[] = s.big
      ? [
          {
            key: "all",
            label:
              outer === "orders"
                ? ko
                  ? "주문 10건"
                  : "10 orders"
                : ko
                  ? "손님 10만"
                  : "100,000 cust.",
            tone: "active",
            hit: false,
          },
        ]
      : outer === "orders"
        ? [
            {
              key: WANTED,
              label: ko ? `주문 ${WANTED}` : `order ${WANTED}`,
              tone: "active",
              hit: true,
            },
          ]
        : CUSTOMERS.map((c, i) => ({
            key: String(c.id),
            label: nameOf(c, ko),
            tone: "active",
            hit: partnerOf(ORDERS[wanted]) === i,
          }));
    const title =
      outer === "orders"
        ? ko
          ? "바깥: 주문"
          : "outer: orders"
        : ko
          ? "바깥: 손님"
          : "outer: customers";
    const tall = v.pick(3 * step, 3 * step);
    return [
      <Say
        key={`t${n}`}
        x={cx}
        y={cy - tall / 2 - v.pick(22, 8)}
        size={v.pick(20, 14)}
        text={title}
        tone={on ? "active" : "idle"}
      />,
      ...(on
        ? blocks.flatMap((b, i) => {
            const y = spread(cy, blocks.length, step, i);
            return [
              <Block
                key={`${n}-${b.key}`}
                x={x}
                y={y}
                w={outerW}
                h={h}
                depth={v.pick(8, 5)}
                size={v.pick(21, 14)}
                mono={false}
                label={b.label}
                tone={b.tone}
              />,
              <Wire
                key={`${n}-w${b.key}`}
                from={{ x: x + outerW / 2 + v.pick(13, 9), y }}
                to={{
                  x: inner - innerW / 2 - v.pick(6, 4),
                  y: spread(cy, blocks.length, v.pick(30, 22), i),
                }}
                tone={b.hit ? "done" : "idle"}
                active={b.hit || s.big}
                arrow
              />,
            ];
          })
        : [
            <Block
              key={`${n}-ask`}
              x={x}
              y={cy}
              w={outerW}
              h={h}
              size={v.pick(21, 14)}
              mono={false}
              label="?"
              tone="ghost"
            />,
          ]),
      <Block
        key={`${n}-inner`}
        x={inner}
        y={cy}
        w={innerW}
        h={v.pick(120, 84)}
        depth={v.pick(9, 5)}
        size={v.pick(21, 14)}
        mono={false}
        label={outer === "orders" ? (ko ? "손님 표" : "customers") : ko ? "주문 표" : "orders"}
        sub={ko ? "색인으로 찾기" : "by index"}
        tone={on ? "violet" : "idle"}
      />,
      on ? (
        <Pill
          key={`${n}-count`}
          x={cx}
          y={cy + tall / 2 + v.pick(26, 9)}
          size={v.pick(20, 14)}
          text={
            ko
              ? `${searches === 100_000 ? "10만 " : searches}번 찾기`
              : `${searches.toLocaleString("en-US")} ${searches === 1 ? "lookup" : "lookups"}`
          }
          tone="focus"
        />
      ) : null,
    ];
  };
  return (
    <>
      {panel("orders", 0)}
      {panel("customers", 1)}
    </>
  );
}

export function NestedLoopJoinScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "한 줄마다 상대 표에서 찾기" : "One row, then a search in the other table"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "walk" ? walk(s, v, ko) : sides(s, v, ko))}
    </ScenePlayer>
  );
}
