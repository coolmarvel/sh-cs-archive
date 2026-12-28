// 짝이 없는 줄도 남기기 (DB-001). LEFT, RIGHT 와 FULL, 짝이 없는 줄만 고르기.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { CUSTOMERS, ORDERS, join, sameCustomer } from "../join-pairs-rows/shop";

export type Keep = "inner" | "left" | "right" | "full";
export const KEEPS: readonly Keep[] = ["inner", "left", "right", "full"];

export type OuterState =
  | {
      view: "tables";
      /** 왼쪽에 놓은 표 */
      left: "orders" | "customers";
      keep: Keep;
      /** 짝이 없던 줄만 남겼나 */
      onlyAlone: boolean;
      /** 짚어 보이는 것: 짝 없이 남긴 줄(kept)이나 빠진 줄(dropped) */
      point: "none" | "kept" | "dropped";
    }
  | { view: "counts" };

export interface Row {
  order: string | null;
  customer: number | null;
}

/** 결과의 줄. 왼쪽에 어느 표를 놓든 (주문, 손님) 으로 적는다 */
export function rowsOf(left: "orders" | "customers", keep: Keep): Row[] {
  if (left === "orders")
    return join(ORDERS, CUSTOMERS, sameCustomer, keep).map((r) => ({
      order: r.left?.id ?? null,
      customer: r.right?.id ?? null,
    }));
  return join(CUSTOMERS, ORDERS, (c, o) => sameCustomer(o, c), keep).map((r) => ({
    order: r.right?.id ?? null,
    customer: r.left?.id ?? null,
  }));
}

export const alone = (r: Row) => r.order === null || r.customer === null;

export function scenarios(locale: Locale): Scenario<OuterState>[] {
  const ko = locale === "ko";
  const f = (state: OuterState, caption: string): Frame<OuterState> => ({ state, caption });
  const t = (
    left: "orders" | "customers",
    keep: Keep,
    more: { onlyAlone?: boolean; point?: "kept" | "dropped" } = {},
  ): OuterState => ({
    view: "tables",
    left,
    keep,
    onlyAlone: more.onlyAlone ?? false,
    point: more.point ?? "none",
  });
  return [
    {
      label: ko ? "왼쪽을 다 남기면" : "Keep the left side",
      frames: [
        f(
          t("orders", "inner"),
          ko
            ? "그냥 조인하면 짝이 된 세 줄만 나옵니다. 주문 D 와 손님 서연은 빠졌습니다."
            : "A plain join gives only the three pairs. Order D and customer Sue are left out.",
        ),
        f(
          t("orders", "left", { point: "kept" }),
          ko
            ? "LEFT JOIN 은 왼쪽에 적은 표의 줄을 모두 남깁니다. 짝이 없던 D 가 붙습니다."
            : "A LEFT JOIN keeps every row of the table written on the left. D is added.",
        ),
        f(
          t("orders", "left"),
          ko
            ? "D 의 이름 칸은 채울 값이 없어 NULL 입니다. 주문 넷이 모두 나왔습니다."
            : "There is no name to put next to D, so it says NULL. All four orders are there.",
        ),
        f(
          t("orders", "left", { point: "dropped" }),
          ko
            ? "오른쪽 표는 짝이 된 줄만 씁니다. 주문이 없는 서연은 여전히 결과에 없습니다."
            : "The right table only adds rows that found a partner. Sue is still not in the result.",
        ),
      ],
    },
    {
      label: ko ? "오른쪽과 양쪽" : "The right side, or both",
      frames: [
        f(
          t("orders", "right", { point: "kept" }),
          ko
            ? "RIGHT JOIN 은 오른쪽 표를 모두 남깁니다. 이번에는 서연이 붙고 D 는 빠집니다."
            : "A RIGHT JOIN keeps the right table instead. Now Sue is added, and D is left out.",
        ),
        f(
          t("customers", "left", { point: "kept" }),
          ko
            ? "두 표의 자리를 바꾸고 LEFT JOIN 을 써도 같은 네 줄입니다. 그래서 하나만 알아도 됩니다."
            : "Swap the tables and use a LEFT JOIN: the same four rows. So knowing one of the two is enough.",
        ),
        f(
          t("orders", "full", { point: "kept" }),
          ko
            ? "FULL JOIN 은 양쪽을 다 남깁니다. D 와 서연이 함께 붙어 다섯 줄입니다."
            : "A FULL JOIN keeps both sides. D and Sue are both added, which makes five rows.",
        ),
        f(
          { view: "counts" },
          ko
            ? "같은 두 표에서 나온 줄의 수입니다. 짝이 된 셋은 어느 조인에나 들어 있습니다."
            : "The rows we get from the same two tables. The three pairs are in every one of them.",
        ),
      ],
    },
    {
      label: ko ? "짝이 없는 줄만" : "Only the ones left over",
      frames: [
        f(
          t("customers", "left"),
          ko
            ? "한 번도 주문하지 않은 손님을 찾습니다. 손님을 왼쪽에 놓고 LEFT JOIN 합니다."
            : "Who has never ordered? We put the customers on the left and use a LEFT JOIN.",
        ),
        f(
          t("customers", "left", { point: "kept" }),
          ko
            ? "주문이 있는 손님의 줄에는 주문 번호가 있습니다. 비어 있는 것은 서연의 줄뿐입니다."
            : "Rows of customers who ordered have an order in them. Only Sue's row says NULL.",
        ),
        f(
          t("customers", "left", { onlyAlone: true }),
          ko
            ? "주문 칸이 NULL 인 줄만 남기면 답이 나옵니다. 서연입니다."
            : "Keep only the rows where the order is NULL, and there is the answer: Sue.",
        ),
        f(
          t("orders", "left", { onlyAlone: true, point: "kept" }),
          ko
            ? "주문을 왼쪽에 놓으면 손님이 없는 주문이 나옵니다. 비회원 주문 D 입니다."
            : "With the orders on the left, we find orders without a customer: D, from a guest.",
        ),
      ],
    },
  ];
}

export function describe(s: OuterState): string {
  if (s.view === "counts") return KEEPS.map((k) => `${k} ${rowsOf("orders", k).length}`).join(", ");
  const rows = rowsOf(s.left, s.keep).filter((r) => !s.onlyAlone || alone(r));
  return `${s.left} ${s.keep} | ${rows.map((r) => `${r.order ?? "NULL"}-${r.customer ?? "NULL"}`).join(" ")}${s.onlyAlone ? " | only without a partner" : ""}${s.point === "none" ? "" : ` | ${s.point}`}`;
}
