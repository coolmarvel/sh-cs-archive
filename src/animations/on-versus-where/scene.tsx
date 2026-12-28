"use client";

// 조건을 ON 에 둘까 WHERE 에 둘까 (DB-001). 초록이 짝이 된 줄과 참, 회색이 거짓, 보라가 짝이 없어 NULL 을 채운 줄과 모름, 주황이 조건을 둔 곳이다.
import { Block, Pill, ScenePlayer } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { CUSTOMERS, ORDERS, nameOf, truthWord } from "../join-pairs-rows/shop";
import { drawTable, link, rowsHeight, tableBox, type Table } from "../join-pairs-rows/shop-actors";
import { answer, ask, describe, joined, pairs, scenarios, type OnState } from "./frames";

function draw(s: OnState, v: StageView, ko: boolean) {
  const size = v.pick(22, 13);
  const made = pairs(s);
  const started = s.step !== "start";
  const rows =
    s.step === "start" ? [] : s.step === "paired" ? made : s.step === "cut" ? answer(s) : joined(s);
  const tall = rowsHeight(4, size);
  const bar = v.pick(48, 36);
  const barGap = v.pick(22, 14);
  const total = v.pick(tall, tall * 2 + 18) + bar + barGap;
  const top = v.cy - total / 2 + bar + barGap;
  const how = (delivery: boolean) =>
    delivery ? (ko ? "배달" : "delivery") : ko ? "포장" : "pickup";
  const customers: Table = {
    key: "customers",
    title: ko ? "손님 표" : "customers",
    x: v.pick(157, 74),
    top,
    size,
    cols: [
      { label: ko ? "번호" : "no.", w: v.pick(66, 46) },
      { label: ko ? "이름" : "name", w: v.pick(86, 62) },
    ],
    rows: CUSTOMERS.map((c) => {
      const has = made.some((r) => r.left === c);
      const tone: Tone = !started ? "idle" : has ? "done" : s.step === "paired" ? "idle" : "violet";
      return { key: String(c.id), cells: [String(c.id), nameOf(c, ko)], tone };
    }),
  };
  const orders: Table = {
    key: "orders",
    title: ko ? "주문 표" : "orders",
    x: v.pick(415, 286),
    top,
    size,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(64, 48) },
      { label: ko ? "손님" : "cust.", w: v.pick(80, 54) },
      { label: ko ? "받기" : "how", w: v.pick(92, 68) },
    ],
    rows: ORDERS.map((o) => ({
      key: o.id,
      cells: [o.id, o.customer === null ? "NULL" : String(o.customer), how(o.delivery)],
      tone: started && made.some((r) => r.right === o) ? "done" : "idle",
    })),
  };
  const judged = s.step === "judged";
  const resultTone = (r: (typeof rows)[number]): Tone => {
    if (!judged) return r.right === null ? "violet" : "done";
    const t = ask(s.extra, r);
    return t === null ? "violet" : t ? "done" : "idle";
  };
  const result: Table = {
    key: "result",
    title: ko ? "결과" : "result",
    x: v.pick(698, v.cx - 14),
    top: v.pick(top, top + tall + 18),
    size,
    slots: 4,
    cols: [
      { label: ko ? "이름" : "name", w: v.pick(80, 72) },
      { label: ko ? "주문" : "order", w: v.pick(70, 62) },
      { label: ko ? "받기" : "how", w: v.pick(92, 78) },
    ],
    rows: rows.map((r) => ({
      key: `${r.left!.id}-${r.right?.id}`,
      cells: [nameOf(r.left!, ko), r.right?.id ?? "NULL", r.right ? how(r.right.delivery) : "NULL"],
      tone: resultTone(r),
      lift: s.step === "cut",
    })),
  };
  const extra =
    s.extra === "delivery" ? (ko ? "배달" : "delivery") : ko ? "1번 손님" : "customer 1";
  const places = [
    {
      key: "on",
      text: `ON ${ko ? "번호 같음" : "same number"}${s.place === "on" ? (ko ? ` 그리고 ${extra}` : ` and ${extra}`) : ""}`,
      on: s.place === "on",
    },
    {
      key: "where",
      text: s.place === "where" ? `WHERE ${extra}` : ko ? "WHERE 없음" : "no WHERE",
      on: s.place === "where",
    },
  ];
  // 글이 긴 쪽(조건을 둔 곳)을 넓게
  const wide = v.pick(350, 226);
  const thin = v.pick(310, 142);
  const barGapX = v.pick(28, 10);
  const barLeft = v.cx - (wide + thin + barGapX) / 2;
  const box = tableBox(result);
  return (
    <>
      {places.map((p, i) => (
        <Block
          key={p.key}
          x={
            i === 0
              ? barLeft + (p.on ? wide : thin) / 2
              : barLeft + wide + thin + barGapX - (p.on ? wide : thin) / 2
          }
          y={top - barGap - bar / 2}
          w={p.on ? wide : thin}
          h={bar}
          depth={v.pick(7, 4)}
          size={v.pick(20, 13)}
          mono={false}
          label={p.text}
          tone={p.on ? "focus" : "dark"}
        />
      ))}
      {drawTable(customers)}
      {drawTable(orders)}
      {drawTable(result)}
      {started
        ? made.map((r) =>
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
        : null}
      {judged
        ? rows.map((r, i) => {
            const t = ask(s.extra, r);
            return (
              <Pill
                key={`t${r.left!.id}-${r.right?.id}`}
                x={box.right + v.pick(46, 40)}
                y={box.rowY(i)}
                size={v.pick(16, 12)}
                text={truthWord(t, ko)}
                tone={t === null ? "violet" : t ? "done" : "idle"}
              />
            );
          })
        : null}
    </>
  );
}

export function OnVersusWhereScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 조건을 다른 자리에" : "The same condition in two places"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
