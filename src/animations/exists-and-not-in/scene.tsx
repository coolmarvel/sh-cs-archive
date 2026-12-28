"use client";

// 있는지만 묻기 (DB-001). 파랑이 지금 묻는 손님, 초록이 참과 남은 손님, 회색이 거짓이거나 짝이 없거나 아직 보지 않은 줄, 보라가 모름, 빨강이 빠진 손님, 남색이 견주는 식과 손님, 주황이 지금 던진 물음이다.
import { Block, Pill, ScenePlayer, Wire, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  CUSTOMERS,
  ORDERS,
  and,
  equal,
  join,
  nameOf,
  not,
  sameCustomer,
  truthWord,
  type Truth,
} from "../join-pairs-rows/shop";
import { drawTable, link, rowsHeight, type Table } from "../join-pairs-rows/shop-actors";
import { describe, listOf, lookFor, notIn, scenarios, stays, type ExistsState } from "./frames";

type Of<V extends ExistsState["view"]> = Extract<ExistsState, { view: V }>;

const toneOf = (t: Truth): Tone => (t === null ? "violet" : t ? "done" : "idle");

function scan(s: Of<"scan"> | Of<"join">, v: StageView, ko: boolean) {
  const size = v.pick(23, 14);
  const joined = s.view === "join";
  const tall = rowsHeight(4, size);
  const low = rowsHeight(3, size);
  const bar = v.pick(44, 32);
  const barGap = v.pick(24, 14);
  const total = v.pick(tall, tall + 16 + low) + bar + barGap;
  const top = v.cy - total / 2 + bar + barGap;
  const who = joined ? undefined : CUSTOMERS[s.who];
  const now = who ? lookFor(who) : undefined;
  const done = joined ? CUSTOMERS.length : s.written ? s.who + 1 : Math.max(s.who, 0);
  const hasMatch = (i: number) => lookFor(CUSTOMERS[i]).found;
  const pairs = join(CUSTOMERS, ORDERS, (c, o) => sameCustomer(o, c));
  const customers: Table = {
    key: "customers",
    title: ko ? "손님 표" : "customers",
    x: v.pick(158, 84),
    top,
    size,
    cols: [
      { label: ko ? "번호" : "no.", w: v.pick(76, 50) },
      { label: ko ? "이름" : "name", w: v.pick(100, 66) },
    ],
    rows: CUSTOMERS.map((c, i) => {
      const keep = joined ? hasMatch(i) : stays(s.want, c);
      const tone: Tone = i < done ? (keep ? "done" : "danger") : c === who ? "active" : "idle";
      return {
        key: String(c.id),
        cells: [String(c.id), nameOf(c, ko)],
        tone,
        lift: c === who,
      };
    }),
  };
  const answerCol = { label: ko ? "맞는가" : "match?", w: v.pick(104, 72) };
  const orders: Table = {
    key: "orders",
    title: ko ? "주문 표" : "orders",
    x: v.pick(480, 288),
    top,
    size,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(76, 46) },
      { label: ko ? "손님" : "cust.", w: v.pick(96, 56) },
      answerCol,
    ],
    rows: ORDERS.map((o, i) => {
      const seen = now ? i < now.answers.length : false;
      const t = seen ? now!.answers[i] : undefined;
      const used = joined && o.customer !== null;
      return {
        key: o.id,
        cells: [
          o.id,
          o.customer === null ? "NULL" : String(o.customer),
          t === undefined ? "" : truthWord(t, ko),
        ],
        tone: used ? "done" : t === undefined ? "idle" : toneOf(t),
        dim: now ? !seen : false,
        lift: t === true,
      };
    }),
  };
  const names = joined
    ? pairs.map((r) => ({ key: `${r.left!.id}${r.right!.id}`, name: nameOf(r.left!, ko) }))
    : CUSTOMERS.slice(0, done)
        .filter((c) => stays(s.want, c))
        .map((c) => ({ key: `only${c.id}`, name: nameOf(c, ko) }));
  const result: Table = {
    key: "result",
    title: ko ? "결과" : "result",
    x: v.pick(794, v.cx),
    top: v.pick(top, top + tall + 16),
    size,
    slots: 3,
    cols: [{ label: ko ? "이름" : "name", w: v.pick(150, 140) }],
    rows: names.map((n) => ({ key: n.key, cells: [n.name], tone: "done" })),
  };
  const text = joined
    ? "JOIN"
    : s.want === "some"
      ? ko
        ? "EXISTS (맞는 주문)"
        : "EXISTS (a matching order)"
      : ko
        ? "NOT EXISTS (맞는 주문)"
        : "NOT EXISTS (a matching order)";
  return (
    <>
      <Block
        key="ask"
        x={v.cx}
        y={top - barGap - bar / 2}
        w={v.pick(400, 270)}
        h={bar}
        depth={v.pick(7, 4)}
        size={v.pick(20, 14)}
        mono={false}
        label={text}
        tone="focus"
      />
      {drawTable(customers)}
      {drawTable(orders)}
      {drawTable(result)}
      {joined
        ? pairs.map((r) =>
            link(
              v,
              `w${r.right!.id}`,
              customers,
              CUSTOMERS.indexOf(r.left!),
              orders,
              ORDERS.indexOf(r.right!),
              "done",
            ),
          )
        : now?.found
          ? link(
              v,
              "hit",
              customers,
              s.view === "scan" ? s.who : 0,
              orders,
              now.answers.length - 1,
              "done",
            )
          : null}
    </>
  );
}

const listText = (nulls: boolean) =>
  listOf(nulls)
    .map((n) => (n === null ? "NULL" : String(n)))
    .join(", ");

function list(s: Of<"list">, v: StageView, ko: boolean) {
  const numbers = listOf(true);
  const h = v.pick(54, 46);
  const step = h + v.pick(16, 13);
  const w = v.pick(300, 176);
  const answerW = v.pick(170, 100);
  const gap = v.pick(90, 52);
  const left = v.cx - (w + gap + answerW) / 2;
  const y = (i: number) => spread(v.cy, 6, step, i);
  const answers = numbers.map((n) => not(equal(3, n)));
  const whole = answers.reduce<Truth>((a, b) => and(a, b), true);
  const ended = s.asked === numbers.length;
  const cells: { key: string; text: string; answer: Truth; on: boolean; tone: Tone }[] = [
    ...numbers.map((n, i) => ({
      key: `n${i}`,
      text: `3 <> ${n ?? "NULL"}`,
      answer: answers[i],
      on: i < s.asked,
      tone: "dark" as Tone,
    })),
    {
      key: "and",
      text: ko ? "모두 AND 로" : "all joined by AND",
      answer: whole,
      on: ended,
      tone: "focus",
    },
  ];
  return (
    <>
      <Block
        key="ask"
        x={v.cx}
        y={y(0) - v.pick(6, 4)}
        w={v.pick(460, 300)}
        h={h}
        depth={v.pick(8, 5)}
        size={v.pick(24, 16)}
        label={`3 NOT IN (${listText(true)})`}
        tone="focus"
      />
      {cells.map((c, i) => {
        const yy = y(i + 1);
        const isAnd = c.key === "and";
        return [
          <Block
            key={`q${c.key}`}
            x={left + w / 2}
            y={yy}
            w={w}
            h={h}
            depth={v.pick(8, 5)}
            size={isAnd ? v.pick(21, 14) : v.pick(24, 16)}
            mono={!isAnd}
            label={c.on ? c.text : undefined}
            tone={c.on ? c.tone : "ghost"}
          />,
          c.on ? (
            <Wire
              key={`w${c.key}`}
              from={{ x: left + w + v.pick(14, 9), y: yy }}
              to={{ x: left + w + gap - v.pick(6, 4), y: yy }}
              tone={toneOf(c.answer)}
              active={s.asked === 3 || i >= 3}
              arrow
            />
          ) : null,
          <Block
            key={`a${c.key}`}
            x={left + w + gap + answerW / 2}
            y={yy}
            w={answerW}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(22, 15)}
            mono={false}
            label={c.on ? truthWord(c.answer, ko) : undefined}
            tone={c.on ? toneOf(c.answer) : "ghost"}
            lift={c.on && isAnd}
          />,
        ];
      })}
    </>
  );
}

function all(s: Of<"all">, v: StageView, ko: boolean) {
  const h = v.pick(66, 54);
  const step = h + v.pick(20, 18);
  const cols = [v.pick(190, 104), v.pick(180, 100), v.pick(200, 108)];
  const gap = v.pick(56, 28);
  const total = cols.reduce((a, b) => a + b, 0) + gap * 2;
  const left = v.cx - total / 2;
  const x = (c: number) => left + cols.slice(0, c).reduce((a, b) => a + b + gap, 0) + cols[c] / 2;
  const y = (i: number) => spread(v.cy, 5, step, i);
  const answers = CUSTOMERS.map((c) => notIn(c.id, listOf(s.nulls)));
  const count = answers.filter((t) => t === true).length;
  return (
    <>
      <Block
        key="ask"
        x={v.cx}
        y={y(0)}
        w={v.pick(520, 330)}
        h={h}
        depth={v.pick(8, 5)}
        size={v.pick(24, 16)}
        mono={!ko}
        label={ko ? `번호 NOT IN (${listText(s.nulls)})` : `number NOT IN (${listText(s.nulls)})`}
        tone="focus"
      />
      {CUSTOMERS.map((c, i) => {
        const t = answers[i];
        const kept = t === true;
        return [
          <Block
            key={`c${c.id}`}
            x={x(0)}
            y={y(i + 1)}
            w={cols[0]}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(23, 15)}
            mono={false}
            label={nameOf(c, ko)}
            sub={ko ? `${c.id}번` : `number ${c.id}`}
            tone="dark"
          />,
          <Block
            key={`t${c.id}`}
            x={x(1)}
            y={y(i + 1)}
            w={cols[1]}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(22, 15)}
            mono={false}
            label={truthWord(t, ko)}
            tone={toneOf(t)}
          />,
          <Block
            key={`r${c.id}`}
            x={x(2)}
            y={y(i + 1)}
            w={cols[2]}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(22, 15)}
            mono={false}
            label={kept ? (ko ? "남는다" : "stays") : ko ? "빠진다" : "left out"}
            tone={kept ? "done" : "danger"}
            lift={kept}
          />,
        ];
      })}
      <Pill
        key="count"
        x={v.cx}
        y={y(4)}
        size={v.pick(20, 14)}
        text={ko ? `결과 ${count}줄` : `${count} ${count === 1 ? "row" : "rows"} in the result`}
        tone={count ? "done" : "danger"}
      />
    </>
  );
}

export function ExistsAndNotInScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "맞는 주문이 있는지만 묻기" : "Only asking whether a match exists"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "list" ? list(s, v, ko) : s.view === "all" ? all(s, v, ko) : scan(s, v, ko)
      }
    </ScenePlayer>
  );
}
