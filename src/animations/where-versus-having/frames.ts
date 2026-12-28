// WHERE 는 묶기 전의 줄을, HAVING 은 묶은 뒤의 무리를 거른다 (DB-002).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ORDERS, type Order } from "@/animations/join-pairs-rows/shop";
import { groupBy, type Group } from "../group-by-piles/groups";

/** 값이 5 이상인 주문만 */
export const LEAST_PRICE = 5;
/** 두 건 이상인 무리만 */
export const LEAST_COUNT = 2;

export interface FilterState {
  where: boolean;
  having: boolean;
  step: "ask" | "rows" | "piles" | "counted" | "groups";
}

export const passes = (o: Order): boolean => o.price >= LEAST_PRICE;

/** 적힌 뜻 그대로: 줄을 거르고, 묶고, 무리를 거른다 */
export function run(where: boolean, having: boolean) {
  const rows = where ? ORDERS.filter(passes) : [...ORDERS];
  const groups: Group<Order>[] = groupBy(rows, (o) => [o.customer]);
  const kept = having ? groups.filter((g) => g.rows.length >= LEAST_COUNT) : groups;
  return { rows, groups, kept };
}

export function scenarios(locale: Locale): Scenario<FilterState>[] {
  const ko = locale === "ko";
  const f = (
    where: boolean,
    having: boolean,
    step: FilterState["step"],
    caption: string,
  ): Frame<FilterState> => ({ state: { where, having, step }, caption });
  return [
    {
      label: ko ? "묶기 전에 거르면" : "Before grouping",
      frames: [
        f(
          true,
          false,
          "ask",
          ko
            ? "값이 5 이상인 주문만 손님별로 세려고 합니다. 이 조건은 줄 하나만 봐도 답할 수 있습니다."
            : "We count the orders priced 5 or more, by customer. To check a price, one row is enough.",
        ),
        f(
          true,
          false,
          "rows",
          ko
            ? "그래서 묶기 전에 줄마다 묻습니다. C 는 4 라서 빠집니다."
            : "So each row is asked before any grouping. C costs 4, so it is left out.",
        ),
        f(
          true,
          false,
          "piles",
          ko
            ? "남은 셋만 무리에 담습니다. C 는 어느 무리에도 들어가지 않습니다."
            : "Only the remaining three go into piles. C is in none of them.",
        ),
        f(
          true,
          false,
          "counted",
          ko
            ? "세어 보면 저마다 한 건입니다. 1번 손님의 C 는 세지도 더하지도 않았습니다."
            : "Counting gives one each. Order C of customer 1 was neither counted nor added.",
        ),
      ],
    },
    {
      label: ko ? "묶은 뒤에 거르면" : "After grouping",
      frames: [
        f(
          false,
          true,
          "ask",
          ko
            ? "이번에는 주문이 두 건 이상인 손님을 찾습니다. 줄 하나만 봐서는 몇 건인지 모릅니다."
            : "Now we want customers with two orders or more. One row cannot tell how many there are.",
        ),
        f(
          false,
          true,
          "piles",
          ko
            ? "그러니 먼저 모두 무리에 담습니다. 빠진 줄은 없습니다."
            : "So first, everything goes into piles. No row has been left out.",
        ),
        f(
          false,
          true,
          "counted",
          ko
            ? "무리마다 셉니다. 이제야 1번은 두 건, 나머지는 한 건이라고 답할 수 있습니다."
            : "Each pile is counted. Only now can we say it: two for customer 1, one for the others.",
        ),
        f(
          false,
          true,
          "groups",
          ko
            ? "한 건뿐인 무리는 통째로 빠집니다. 1번 손님만 남았습니다."
            : "Piles with a single order are dropped whole. Only customer 1 is left.",
        ),
      ],
    },
    {
      label: ko ? "둘을 함께 쓰면" : "Both together",
      frames: [
        f(
          true,
          true,
          "ask",
          ko
            ? "값이 5 이상인 주문이 두 건 이상인 손님을 찾습니다. 하나는 줄에, 하나는 무리에 묻습니다."
            : "Who has two or more orders priced 5 or more? One question for rows, one for piles.",
        ),
        f(
          true,
          true,
          "rows",
          ko
            ? "줄에 묻는 WHERE 가 먼저입니다. C 가 빠집니다."
            : "WHERE, which asks the rows, comes first. C is left out.",
        ),
        f(
          true,
          true,
          "counted",
          ko
            ? "남은 셋을 묶어 셉니다. 1번 손님도 이제 한 건뿐입니다."
            : "The remaining three are grouped and counted. Customer 1 is down to one order as well.",
        ),
        f(
          true,
          true,
          "groups",
          ko
            ? "두 건 이상인 무리가 없으니 답은 한 줄도 없습니다. 조건 하나로 답이 달라졌습니다."
            : "No pile has two, so the answer has no rows at all. One condition changed the result.",
        ),
      ],
    },
  ];
}

export function describe(s: FilterState): string {
  const r = run(s.where, s.having);
  const text = (groups: readonly Group<Order>[]) =>
    groups.map((g) => `${g.key[0] ?? "NULL"}:${g.rows.map((o) => o.id).join("")}`).join(" ") || "-";
  const clause = [s.where ? "where" : "", s.having ? "having" : ""].filter(Boolean).join("+");
  return `${clause} | ${s.step} | ${
    s.step === "ask"
      ? "-"
      : s.step === "rows"
        ? r.rows.map((o) => o.id).join(" ")
        : text(s.step === "groups" ? r.kept : r.groups)
  }`;
}
