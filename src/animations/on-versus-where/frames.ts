// 조건을 ON 에 둘까 WHERE 에 둘까 (DB-001). 오른쪽 표의 조건을 ON 에, WHERE 에, 그리고 왼쪽 표의 조건.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  CUSTOMERS,
  ORDERS,
  and,
  join,
  sameCustomer,
  type Customer,
  type Joined,
  type Order,
  type Truth,
} from "../join-pairs-rows/shop";

/** 덧붙이는 조건: 오른쪽 표의 '배달' 이거나 왼쪽 표의 '1번 손님' */
export type Extra = "delivery" | "first";
export type Place = "on" | "where";

export interface OnState {
  extra: Extra;
  place: Place;
  /** 표만(start), 짝지은 뒤(paired), 짝 없는 줄까지 붙은 뒤(kept), WHERE 가 물은 뒤(judged), 남은 줄(cut) */
  step: "start" | "paired" | "kept" | "judged" | "cut";
}

type Pair = Joined<Customer, Order>;

/** 덧붙인 조건을 조인한 줄에 물은 답. 짝이 없어 NULL 이면 모름이다 */
export function ask(extra: Extra, r: Pair): Truth {
  if (extra === "first") return r.left === null ? null : r.left.id === 1;
  return r.right === null ? null : r.right.delivery;
}

const onPair = (s: Pick<OnState, "extra" | "place">) => (c: Customer, o: Order) =>
  s.place === "on"
    ? and(sameCustomer(o, c), ask(s.extra, { left: c, right: o }))
    : sameCustomer(o, c);

/** ON 까지의 짝 */
export const pairs = (s: Pick<OnState, "extra" | "place">): Pair[] =>
  join(CUSTOMERS, ORDERS, onPair(s));
/** LEFT JOIN 의 결과 */
export const joined = (s: Pick<OnState, "extra" | "place">): Pair[] =>
  join(CUSTOMERS, ORDERS, onPair(s), "left");
/** 마지막 답 */
export const answer = (s: Pick<OnState, "extra" | "place">): Pair[] =>
  joined(s).filter((r) => s.place === "on" || ask(s.extra, r) === true);

export function scenarios(locale: Locale): Scenario<OnState>[] {
  const ko = locale === "ko";
  const f = (state: OnState, caption: string): Frame<OnState> => ({ state, caption });
  const s = (extra: Extra, place: Place, step: OnState["step"]): OnState => ({
    extra,
    place,
    step,
  });
  return [
    {
      label: ko ? "ON 에 두면" : "In ON",
      frames: [
        f(
          s("delivery", "on", "start"),
          ko
            ? "손님을 모두 보이고, 그 옆에 배달 주문만 붙이려고 합니다. 손님이 왼쪽 표입니다."
            : "We want every customer, with only delivery orders next to them. Customers go left.",
        ),
        f(
          s("delivery", "on", "paired"),
          ko
            ? "조건 둘을 다 ON 에 둡니다. 번호가 같고 배달인 짝은 민지와 A 하나뿐입니다."
            : "Both conditions go into ON. Only Mia and A have the same number and are a delivery.",
        ),
        f(
          s("delivery", "on", "kept"),
          ko
            ? "준호와 서연은 짝이 없습니다. LEFT JOIN 이라 주문 칸을 NULL 로 채워 남깁니다."
            : "Jon and Sue have no pair. As it is a LEFT JOIN, they stay with NULL for the order.",
        ),
        f(
          s("delivery", "on", "cut"),
          ko
            ? "손님 셋이 모두 있고 배달 주문만 붙었습니다. 바라던 답입니다."
            : "All three customers are there, with only delivery orders added. Just what we wanted.",
        ),
      ],
    },
    {
      label: ko ? "WHERE 에 두면" : "In WHERE",
      frames: [
        f(
          s("delivery", "where", "start"),
          ko
            ? "이번에는 ON 에 번호만 두고, 배달인지는 WHERE 에서 묻습니다."
            : "Now ON holds only the number, and WHERE asks whether it is a delivery.",
        ),
        f(
          s("delivery", "where", "kept"),
          ko
            ? "먼저 번호로 잇습니다. 민지 두 줄, 준호 한 줄, NULL 을 채운 서연까지 네 줄입니다."
            : "The numbers are joined first: two rows for Mia, one for Jon, and Sue with NULL.",
        ),
        f(
          s("delivery", "where", "judged"),
          ko
            ? "WHERE 는 이 줄마다 묻습니다. A 는 참, 포장인 둘은 거짓, NULL 인 서연은 모름입니다."
            : "WHERE then asks each row. A is true, the two pickups are false, Sue's NULL is unknown.",
        ),
        f(
          s("delivery", "where", "cut"),
          ko
            ? "참인 한 줄만 남습니다. 준호와 서연이 사라져, 그냥 조인한 것과 같아졌습니다."
            : "Only the true row stays. Jon and Sue are gone, as if it had been a plain join.",
        ),
      ],
    },
    {
      label: ko ? "왼쪽 표의 조건이면" : "A left-side condition",
      frames: [
        f(
          s("first", "on", "start"),
          ko
            ? "이번에는 왼쪽 표를 고르는 조건입니다. 1번 손님의 줄만 보려고 합니다."
            : "This time the condition is about the left table. We only want rows of customer 1.",
        ),
        f(
          s("first", "on", "kept"),
          ko
            ? "ON 에 두면 짝짓기만 막습니다. 준호와 서연은 짝을 잃었을 뿐 NULL 을 달고 남습니다."
            : "In ON it only stops the pairing. Jon and Sue lose their orders but stay, with NULL.",
        ),
        f(
          s("first", "where", "judged"),
          ko
            ? "WHERE 에 두면 다 이은 뒤에 묻습니다. 1번이 아닌 준호와 서연의 줄은 거짓입니다."
            : "In WHERE it is asked after joining. The rows of Jon and Sue are false.",
        ),
        f(
          s("first", "where", "cut"),
          ko
            ? "민지의 두 줄만 남습니다. 왼쪽 줄을 빼려면 WHERE 에 두어야 합니다."
            : "Only Mia's two rows stay. To remove rows of the left table, use WHERE.",
        ),
      ],
    },
  ];
}

export function describe(s: OnState): string {
  const cell = (r: Pair) => `${r.left!.en}-${r.right?.id ?? "NULL"}`;
  const rows =
    s.step === "start"
      ? []
      : s.step === "paired"
        ? pairs(s)
        : s.step === "cut"
          ? answer(s)
          : joined(s);
  const mark = (r: Pair) => {
    const t = ask(s.extra, r);
    return s.step === "judged" ? `${cell(r)}:${t === null ? "?" : t ? "T" : "F"}` : cell(r);
  };
  return `${s.extra} in ${s.place} | ${s.step} | ${rows.map(mark).join(" ") || "-"}`;
}
