"use client";

// 같은 값끼리 한 무리에 담기 (DB-002). 파랑이 방금 담은 주문, 청록이 무리, 초록이 무리마다 나온 결과, 보라가 모름이다.
import { Pill, ScenePlayer } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ORDERS, type Order } from "@/animations/join-pairs-rows/shop";
import { GUESTS, byBoth, byCustomer, byHow, describe, scenarios, type PilesState } from "./frames";
import { customerText, groupBy, sumPrice, type Group, type Key } from "./groups";
import { drawPiles, pileLayout, type Item, type Pile } from "./piles";

type Of<V extends PilesState["view"]> = Extract<PilesState, { view: V }>;

/** 상자에 적는 작은 글자: 손님 번호와 값 */
export function orderSub(o: Order, v: StageView, ko: boolean): string {
  const n = customerText(o.customer);
  return ko
    ? v.pick(`손님 ${n}, 값 ${o.price}`, `${n}${o.customer === null ? "" : "번"}, 값 ${o.price}`)
    : v.pick(`customer ${n}, price ${o.price}`, `cust. ${n}, ${o.price}`);
}

/** 무리의 이름표 */
export function customerLabel(key: Key, v: StageView, ko: boolean): string {
  return ko
    ? `손님 ${customerText(key)}`
    : v.pick(`customer ${customerText(key)}`, `cust. ${customerText(key)}`);
}

/** 무리마다 나온 값: 합계와 건수 */
export function totals(rows: readonly Order[], ko: boolean) {
  return {
    label: ko ? `합계 ${sumPrice(rows)}` : `sum ${sumPrice(rows)}`,
    sub: ko ? `${rows.length}건` : rows.length === 1 ? "1 order" : `${rows.length} orders`,
  };
}

function toPile(g: Group<Order>, label: string, summed: boolean, ko: boolean): Pile {
  return {
    key: g.key.map((k) => String(k)).join("-"),
    label,
    items: g.rows.map((o) => o.id),
    foot: summed ? { ...totals(g.rows, ko), tone: "done", lift: true } : undefined,
  };
}

function customer(s: Of<"customer">, v: StageView, ko: boolean) {
  const last = s.summed ? null : ORDERS[s.placed - 1];
  const items: Item[] = ORDERS.map((o, i) => ({
    id: o.id,
    label: o.id,
    sub: orderSub(o, v, ko),
    tone: o === last ? "active" : i < s.placed ? "teal" : "idle",
    lift: o === last,
  }));
  const piles = byCustomer(s.placed).map((g) => ({
    ...toPile(g, customerLabel(g.key[0], v, ko), s.summed, ko),
    on: last !== null && last !== undefined && g.rows.includes(last),
  }));
  return drawPiles({ v, items, piles, slots: 3 });
}

function guests(s: Of<"guests">, v: StageView, ko: boolean) {
  const inside = s.step === "together" || s.step === "result";
  const items: Item[] = GUESTS.map((o) => ({
    id: o.id,
    label: o.id,
    sub: orderSub(o, v, ko),
    tone:
      s.step === "compare" ? "violet" : s.step === "together" ? "active" : inside ? "teal" : "idle",
    lift: s.step === "compare" || s.step === "together",
  }));
  const piles = inside
    ? groupBy(GUESTS, (o) => [o.customer]).map((g) => ({
        ...toPile(g, customerLabel(g.key[0], v, ko), s.step === "result", ko),
        on: s.step === "together",
      }))
    : [];
  const box = pileLayout(v, 1, 2, true);
  return (
    <>
      {drawPiles({ v, items, piles, slots: 1 })}
      {s.step === "compare" ? (
        <Pill
          x={v.cx}
          y={box.pileY}
          size={v.pick(20, 13)}
          text={ko ? "NULL = NULL 은 모름" : "NULL = NULL is unknown"}
          tone="violet"
        />
      ) : null}
    </>
  );
}

function columns(s: Of<"columns">, v: StageView, ko: boolean) {
  const how = (d: Key) =>
    d
      ? ko
        ? "배달"
        : v.pick("delivery", s.by === "both" ? "deliv." : "delivery")
      : ko
        ? "포장"
        : "pickup";
  const items: Item[] = ORDERS.map((o) => ({
    id: o.id,
    label: o.id,
    sub: ko
      ? `${customerText(o.customer)}${o.customer === null ? "" : "번"}, ${o.delivery ? "배달" : "포장"}`
      : `${customerText(o.customer)}, ${o.delivery ? v.pick("delivery", "deliv.") : "pickup"}`,
    tone: !s.placed ? "idle" : s.summed ? "teal" : "active",
    lift: s.placed && !s.summed,
  }));
  const groups = s.placed ? (s.by === "how" ? byHow() : byBoth()) : [];
  const piles = groups.map((g) => ({
    ...toPile(
      g,
      s.by === "how"
        ? how(g.key[0])
        : `${customerText(g.key[0])}${ko && g.key[0] !== null ? "번" : ""}, ${how(g.key[1])}`,
      s.summed,
      ko,
    ),
    on: !s.summed,
  }));
  return drawPiles({
    v,
    items,
    piles,
    slots: s.by === "how" ? 2 : 4,
    room: s.by === "how" ? 2 : 1,
  });
}

export function GroupByPilesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "이름표가 같은 주문끼리 담기" : "Sorting orders into piles"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "customer"
          ? customer(s, v, ko)
          : s.view === "guests"
            ? guests(s, v, ko)
            : columns(s, v, ko)
      }
    </ScenePlayer>
  );
}
