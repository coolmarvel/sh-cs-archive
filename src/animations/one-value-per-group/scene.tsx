"use client";

// 무리마다 값이 하나여야 한다 (DB-002). 청록이 무리에 담긴 줄, 초록이 적을 수 있는 값, 빨강이 정할 수 없거나 틀린 값, 파랑이 지금 보는 줄이다.
import { ScenePlayer } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ORDERS, nameOf, type Order } from "@/animations/join-pairs-rows/shop";
import { customerText, groupBy, sumPrice } from "../group-by-piles/groups";
import { drawPiles, type Item, type Pile } from "../group-by-piles/piles";
import { customerLabel, orderSub } from "../group-by-piles/scene";
import {
  LINES,
  byCustomer,
  describe,
  kinds,
  lastName,
  scenarios,
  topPrice,
  topRows,
  type OneValueState,
} from "./frames";

type Of<V extends OneValueState["view"]> = Extract<OneValueState, { view: V }>;
type Foot = Pile["foot"];

function piles(v: StageView, ko: boolean, foot: (rows: Order[]) => Foot): Pile[] {
  return byCustomer().map((g) => ({
    key: String(g.key[0]),
    label: customerLabel(g.key[0], v, ko),
    items: g.rows.map((o) => o.id),
    foot: foot(g.rows),
  }));
}

function name(s: Of<"name">, v: StageView, ko: boolean) {
  const open = byCustomer().filter((g) => kinds(g.rows, (o) => o.id) > 1);
  const items: Item[] = ORDERS.map((o) => {
    const torn = s.step === "which" && open.some((g) => g.rows.includes(o));
    return {
      id: o.id,
      label: o.id,
      sub: orderSub(o, v, ko),
      tone: torn ? "danger" : "teal",
      lift: torn,
    };
  });
  const foot = (rows: Order[]): Foot => {
    const no = customerText(rows[0].customer);
    const ids = rows.map((o) => o.id);
    if (s.step === "piles") return undefined;
    if (s.step === "key")
      return { label: no, sub: ko ? "손님 번호" : "customer", tone: "done", lift: true };
    if (s.step === "sum")
      return { label: String(sumPrice(rows)), sub: ko ? "합계" : "sum", tone: "done", lift: true };
    if (s.step === "which")
      return rows.length > 1
        ? {
            label: ids.join("? ") + "?",
            sub: ko ? "주문 이름" : "order",
            tone: "danger",
            lift: true,
          }
        : { label: ids[0], sub: ko ? "주문 이름" : "order", tone: "idle" };
    return {
      label: ids.join(", "),
      sub: ko ? "이어 붙인 이름" : "names joined",
      tone: "done",
      lift: true,
    };
  };
  return drawPiles({ v, items, piles: piles(v, ko, foot) });
}

function primary(s: Of<"primary">, v: StageView, ko: boolean) {
  const bad = s.step === "refused";
  const items: Item[] = LINES.map((l) => ({
    id: l.order.id,
    label: nameOf(l.customer, ko),
    sub: ko
      ? v.pick(`손님 ${l.customer.id}, 주문 ${l.order.id}`, `${l.customer.id}번, ${l.order.id}`)
      : v.pick(
          `customer ${l.customer.id}, order ${l.order.id}`,
          `cust. ${l.customer.id}, ${l.order.id}`,
        ),
    tone: s.step === "joined" ? "idle" : s.step === "same" ? "active" : "teal",
    lift: s.step === "same",
  }));
  const groups = s.step === "joined" ? [] : groupBy(LINES, (l) => [l.customer.id]);
  const list: Pile[] = groups.map((g) => ({
    key: String(g.key[0]),
    label: bad
      ? ko
        ? `주문 표의 손님 ${g.key[0]}`
        : v.pick(`orders: customer ${g.key[0]}`, `orders: ${g.key[0]}`)
      : ko
        ? `손님 표의 번호 ${g.key[0]}`
        : v.pick(`customers: number ${g.key[0]}`, `customers: ${g.key[0]}`),
    items: g.rows.map((l) => l.order.id),
    foot:
      s.step === "same"
        ? undefined
        : bad
          ? {
              label: ko ? "거절" : "refused",
              sub: ko ? "이름" : "name",
              tone: "danger",
              lift: true,
            }
          : {
              label: nameOf(g.rows[0].customer, ko),
              sub: ko
                ? `합계 ${sumPrice(g.rows.map((l) => l.order))}`
                : `sum ${sumPrice(g.rows.map((l) => l.order))}`,
              tone: "done",
              lift: true,
            },
  }));
  return drawPiles({ v, items, piles: list, slots: 2 });
}

function top(s: Of<"top">, v: StageView, ko: boolean) {
  const best = byCustomer().flatMap((g) => topRows(g.rows));
  const items: Item[] = ORDERS.map((o) => ({
    id: o.id,
    label: o.id,
    sub: orderSub(o, v, ko),
    tone: s.step === "row" && best.includes(o) ? "active" : "teal",
    lift: s.step === "row" && best.includes(o),
    dim: s.step === "row" && !best.includes(o),
  }));
  const foot = (rows: Order[]): Foot => {
    if (s.step === "ask") return undefined;
    const price = topPrice(rows);
    if (s.step === "price") return { label: String(price), sub: "max", tone: "done", lift: true };
    const id = s.step === "mixed" ? lastName(rows) : topRows(rows)[0].id;
    const real = rows.some((o) => o.id === id && o.price === price);
    return {
      label: `${id}, ${price}`,
      sub: real ? (ko ? "있는 주문" : "a real order") : ko ? "없는 주문" : "no such order",
      tone: real ? (s.step === "mixed" ? "idle" : "done") : "danger",
      lift: !real || s.step === "row",
    };
  };
  return drawPiles({ v, items, piles: piles(v, ko, foot) });
}

export function OneValuePerGroupScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "무리마다 한 줄, 칸마다 값 하나" : "One row per pile, one value per column"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "name"
          ? name(s, v, ko)
          : s.view === "primary"
            ? primary(s, v, ko)
            : top(s, v, ko)
      }
    </ScenePlayer>
  );
}
