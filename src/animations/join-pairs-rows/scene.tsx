"use client";

// 조인은 짝짓기다 (DB-001). 파랑이 지금 보는 줄과 물어볼 짝, 초록이 짝이 된 줄과 참, 회색이 거짓, 보라가 모름, 빨강이 짝이 없어 빠진 줄, 주황이 방금 적은 결과다.
import { Block, Pill, ScenePlayer, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { GIFTS, describe, earns, scenarios, type PairState } from "./frames";
import { CUSTOMERS, ORDERS, join, nameOf, sameCustomer, truthWord, type Truth } from "./shop";
import { drawTable, link, rowsHeight, tableBox, type Table } from "./shop-actors";

type Of<V extends PairState["view"]> = Extract<PairState, { view: V }>;

function look(s: Of<"look">, v: StageView, ko: boolean) {
  const size = v.pick(24, 14);
  const done = s.at < 0 && s.seen === ORDERS.length;
  const seen = join(ORDERS.slice(0, s.seen), CUSTOMERS, sameCustomer);
  const now = s.at >= 0 ? ORDERS[s.at] : undefined;
  const has = (o: (typeof ORDERS)[number]) => CUSTOMERS.some((c) => sameCustomer(o, c));
  const tall = rowsHeight(4, size);
  const top = v.pick(v.cy - tall / 2, v.cy - (tall + v.pick(0, 24) + rowsHeight(3, size)) / 2);
  const orders: Table = {
    key: "orders",
    title: ko ? "주문 표" : "orders",
    x: v.pick(172, 98),
    top,
    size,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(96, 62) },
      { label: ko ? "손님" : "customer", w: v.pick(120, 78) },
    ],
    rows: ORDERS.map((o, i) => ({
      key: o.id,
      cells: [o.id, o.customer === null ? "NULL" : String(o.customer)],
      tone:
        i === s.at
          ? has(o)
            ? "active"
            : "danger"
          : i < s.seen
            ? has(o)
              ? "done"
              : "danger"
            : "idle",
      lift: i === s.at,
    })),
  };
  const customers: Table = {
    key: "customers",
    title: ko ? "손님 표" : "customers",
    x: v.pick(480, 302),
    top,
    size,
    cols: [
      { label: ko ? "번호" : "number", w: v.pick(96, 68) },
      { label: ko ? "이름" : "name", w: v.pick(120, 72) },
    ],
    rows: CUSTOMERS.map((c) => {
      const hit = now && sameCustomer(now, c) === true;
      const used = seen.some((r) => r.right === c);
      const tone: Tone = hit ? "active" : used ? "done" : done ? "danger" : "idle";
      return { key: String(c.id), cells: [String(c.id), nameOf(c, ko)], tone, lift: hit };
    }),
  };
  const result: Table = {
    key: "result",
    title: ko ? "결과" : "result",
    x: v.pick(788, v.cx),
    top: v.pick(top, top + tall + 24),
    size,
    slots: 3,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(96, 72) },
      { label: ko ? "이름" : "name", w: v.pick(120, 88) },
    ],
    rows: seen.map((r, i) => ({
      key: r.left!.id,
      cells: [r.left!.id, nameOf(r.right!, ko)],
      tone: now && r.left === now && i === seen.length - 1 ? "focus" : "done",
    })),
  };
  const j = now ? CUSTOMERS.findIndex((c) => sameCustomer(now, c)) : -1;
  return (
    <>
      {drawTable(orders)}
      {drawTable(customers)}
      {drawTable(result)}
      {now && j >= 0 ? link(v, "wire", orders, s.at, customers, j, "active") : null}
      {now && j < 0 ? (
        <Pill
          key="none"
          x={(tableBox(orders).right + tableBox(customers).left) / 2 + v.pick(4, 3)}
          y={tableBox(orders).rowY(s.at)}
          size={v.pick(17, 12)}
          text={ko ? "없음" : "none"}
          tone="danger"
        />
      ) : null}
    </>
  );
}

const TONE_OF = (t: Truth): Tone => (t === null ? "violet" : t ? "done" : "idle");

function grid(s: Of<"grid">, v: StageView, ko: boolean) {
  const byGift = s.with === "gifts";
  const cols = byGift
    ? GIFTS.map((g) => ({
        key: g.id,
        label: ko ? g.ko : g.en,
        sub: ko ? `${g.from} 이상` : `${g.from} or more`,
        ask: ORDERS.map((o) => earns(o, g)),
      }))
    : CUSTOMERS.map((c) => ({
        key: String(c.id),
        label: nameOf(c, ko),
        sub: ko ? `${c.id}번` : `number ${c.id}`,
        ask: ORDERS.map((o) => sameCustomer(o, c)),
      }));
  const w = v.pick(byGift ? 190 : 158, byGift ? 124 : 88);
  const h = v.pick(60, 50);
  const stepX = w + v.pick(16, 9);
  const stepY = h + v.pick(14, 11);
  const headW = v.pick(120, 72);
  const total = headW + v.pick(16, 9) + cols.length * stepX - v.pick(16, 9);
  const left = v.cx - total / 2;
  const colX = (c: number) => left + headW + v.pick(16, 9) + w / 2 + c * stepX;
  const midY = v.cy - v.pick(24, 20);
  const rowY = (r: number) => spread(midY, 5, stepY, r);
  const count = (t: Truth) => cols.flatMap((c) => c.ask).filter((x) => x === t).length;
  const pairs = cols.length * ORDERS.length;
  const condition = byGift
    ? ko
      ? "조건: 주문의 값이 기준 이상"
      : "condition: price is high enough"
    : ko
      ? "조건: 주문의 손님 = 손님의 번호"
      : "condition: same customer number";
  const say = s.kept
    ? ko
      ? `결과 ${count(true)}줄`
      : `${count(true)} rows in the result`
    : s.judged === ORDERS.length
      ? ko
        ? `참 ${count(true)}, 거짓 ${count(false)}${count(null) ? `, 모름 ${count(null)}` : ""}`
        : `true ${count(true)}, false ${count(false)}${count(null) ? `, unknown ${count(null)}` : ""}`
      : s.made && !s.judged
        ? ko
          ? `짝 ${pairs}개`
          : `${pairs} pairs`
        : condition;
  return (
    <>
      {cols.map((c, i) => (
        <Block
          key={`${s.with}-h${c.key}`}
          x={colX(i)}
          y={rowY(0)}
          w={w}
          h={h}
          depth={v.pick(7, 4)}
          size={v.pick(22, 15)}
          mono={false}
          label={c.label}
          sub={c.sub}
          tone="dark"
        />
      ))}
      {ORDERS.map((o, r) => (
        <Block
          key={`r${o.id}`}
          x={left + headW / 2}
          y={rowY(r + 1)}
          w={headW}
          h={h}
          depth={v.pick(7, 4)}
          size={v.pick(22, 15)}
          mono={false}
          label={o.id}
          sub={
            byGift
              ? ko
                ? `값 ${o.price}`
                : `price ${o.price}`
              : o.customer === null
                ? "NULL"
                : ko
                  ? `${o.customer}번`
                  : `cust. ${o.customer}`
          }
          tone="dark"
        />
      ))}
      {cols.map((c, i) =>
        ORDERS.map((o, r) => {
          const t = c.ask[r];
          const judged = r < s.judged;
          const gone = s.kept && t !== true;
          return (
            <Block
              key={`${s.with}-${c.key}-${o.id}`}
              x={colX(i)}
              y={rowY(r + 1)}
              w={w}
              h={h}
              depth={v.pick(7, 4)}
              size={v.pick(20, 14)}
              mono={false}
              label={
                !s.made || gone
                  ? undefined
                  : !judged
                    ? `${o.id}, ${c.label}`
                    : s.kept
                      ? `${o.id}, ${c.label}`
                      : truthWord(t, ko)
              }
              tone={!s.made || gone ? "ghost" : judged ? TONE_OF(t) : "active"}
              lift={s.kept && t === true}
            />
          );
        }),
      )}
      <Pill
        key="say"
        x={v.cx}
        y={rowY(4) + h / 2 + v.pick(44, 34)}
        size={v.pick(19, 13)}
        text={say}
        tone={s.kept ? "done" : "idle"}
      />
    </>
  );
}

export function JoinPairsRowsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "주문과 손님을 짝짓기" : "Pairing orders with customers"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "look" ? look(s, v, ko) : grid(s, v, ko))}
    </ScenePlayer>
  );
}
