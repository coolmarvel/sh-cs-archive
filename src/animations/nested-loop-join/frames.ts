// 중첩 루프 조인 (DB-010): 바깥 표의 줄을 하나씩 들고 안쪽 표에서 짝을 찾는다. 모두 훑기, 색인으로 찾기, 바깥에 둘 표 고르기.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { CUSTOMERS, ORDERS, sameCustomer, type Order } from "../join-pairs-rows/shop";

/** 셋째 시나리오에서 찾는 주문 */
export const WANTED = "B";

export type LoopState =
  | {
      view: "walk";
      /** 안쪽을 모두 훑나, 색인으로 곧장 가나 */
      by: "scan" | "index";
      /** 지금 든 주문의 자리. 없으면 -1 */
      at: number;
      /** 앞에서부터 이만큼의 주문을 끝냈다(지금 든 주문 포함) */
      seen: number;
    }
  | {
      view: "sides";
      /** 몇째 길까지 그렸나: 0 은 아직, 1 은 주문이 바깥, 2 는 손님이 바깥까지 */
      shown: 0 | 1 | 2;
      /** 큰 표의 수로 바꿔 보이나 */
      big: boolean;
    };

/** 주문 하나의 짝을 찾으며 안쪽 표에 한 일. scan 은 견준 줄의 수, index 는 찾은 횟수(번호가 없으면 찾지 않는다) */
export function workFor(o: Order, by: "scan" | "index"): number {
  return by === "scan" ? CUSTOMERS.length : o.customer === null ? 0 : 1;
}

export const workUpTo = (seen: number, by: "scan" | "index"): number =>
  ORDERS.slice(0, seen).reduce((sum, o) => sum + workFor(o, by), 0);

/** 짝이 된 손님의 자리. 없으면 -1 */
export const partnerOf = (o: Order): number =>
  CUSTOMERS.findIndex((c) => sameCustomer(o, c) === true);

export const rowsUpTo = (seen: number): string[] =>
  ORDERS.slice(0, seen).flatMap((o) =>
    CUSTOMERS.filter((c) => sameCustomer(o, c) === true).map((c) => `${o.id}${c.id}`),
  );

/** 바깥에 둔 표의 줄 수. 줄마다 안쪽을 한 번 찾는다 */
export const outerRows = (outer: "orders" | "customers", big: boolean): number =>
  outer === "orders"
    ? big
      ? 10
      : ORDERS.filter((o) => o.id === WANTED).length
    : big
      ? 100_000
      : CUSTOMERS.length;

export function scenarios(locale: Locale): Scenario<LoopState>[] {
  const ko = locale === "ko";
  const f = (state: LoopState, caption: string): Frame<LoopState> => ({ state, caption });
  const walk = (by: "scan" | "index", at: number, seen: number): LoopState => ({
    view: "walk",
    by,
    at,
    seen,
  });
  const sides = (shown: 0 | 1 | 2, big = false): LoopState => ({ view: "sides", shown, big });
  return [
    {
      label: ko ? "모두 훑으면" : "Scan them all",
      frames: [
        f(
          walk("scan", -1, 0),
          ko
            ? "바깥 표인 주문에서 한 줄을 듭니다. 그리고 안쪽 표인 손님에서 그 짝을 찾습니다."
            : "We take one row of the outer table, the orders, and look for its partner in the inner one.",
        ),
        f(
          walk("scan", 0, 1),
          ko
            ? "주문 A 를 들고 손님 셋을 처음부터 끝까지 봅니다. 세 번 견주어 민지를 찾았습니다."
            : "With order A in hand, we go through all three customers. Three comparisons, one match: Mia.",
        ),
        f(
          walk("scan", 1, 2),
          ko
            ? "B 를 들고 다시 처음부터 셋을 봅니다. 여섯 번입니다."
            : "With B in hand, we start over and look at all three again. That makes six.",
        ),
        f(
          walk("scan", 2, 3),
          ko
            ? "C 도 셋을 봅니다. A 때 이미 본 표를 그대로 다시 읽는 셈입니다. 아홉 번입니다."
            : "C looks at all three as well, reading the same table over again. That makes nine.",
        ),
        f(
          walk("scan", 3, 4),
          ko
            ? "D 는 짝이 없습니다. 그래도 셋을 다 봐야 없다는 것을 압니다. 열두 번입니다."
            : "D has no partner, but it takes all three to find that out. That makes twelve.",
        ),
        f(
          walk("scan", -1, 4),
          ko
            ? "넷이 셋씩 견줬으니 4 x 3 = 열둘입니다. 두 표의 줄 수를 곱한 만큼 일합니다."
            : "Four rows looked at three each: 4 x 3 = 12. The work is one row count times the other.",
        ),
      ],
    },
    {
      label: ko ? "색인으로 찾으면" : "Use an index",
      frames: [
        f(
          walk("index", -1, 0),
          ko
            ? "이번에는 손님 번호에 색인이 있습니다. 번호를 주면 그 줄이 있는 곳을 알려 줍니다."
            : "This time the customer numbers have an index. Give it a number, and it tells you the row.",
        ),
        f(
          walk("index", 0, 1),
          ko
            ? "주문 A 의 1번을 색인에 묻고 민지의 줄로 곧장 갑니다. 나머지 둘은 보지 않습니다."
            : "We ask the index for A's number 1 and go straight to Mia's row. The other two stay unread.",
        ),
        f(
          walk("index", 1, 2),
          ko ? "B 의 2번도 한 번에 준호로 갑니다." : "B's number 2 takes us straight to Jon.",
        ),
        f(
          walk("index", 2, 3),
          ko
            ? "C 는 A 처럼 1번입니다. 이미 찾아본 번호지만 색인에 또 묻습니다."
            : "C has number 1, just like A. We have looked it up before, but we ask the index again.",
        ),
        f(
          walk("index", 3, 4),
          ko
            ? "D 는 번호가 없으니 같은 것이 있을 수 없습니다. 묻지 않고 넘어갑니다."
            : "D has no number, so nothing can be equal to it. We move on without asking.",
        ),
        f(
          walk("index", -1, 4),
          ko
            ? "열두 번 견주던 일이 세 번 찾기가 됐습니다. 나온 줄은 앞과 똑같습니다."
            : "Twelve comparisons have become three lookups. The rows that come out are the same.",
        ),
      ],
    },
    {
      label: ko ? "어느 쪽을 바깥에" : "Which one goes outside",
      frames: [
        f(
          sides(0),
          ko
            ? "주문 B 를 낸 손님의 이름만 찾습니다. 색인은 두 표에 다 있습니다. 바깥에는 어느 표를 둘까요?"
            : "We only want the customer of order B. Both tables have an index. Which goes outside?",
        ),
        f(
          sides(1),
          ko
            ? "주문을 바깥에 두면 들 줄이 B 하나입니다. 손님 표를 한 번만 찾으면 됩니다."
            : "With the orders outside, there is one row to take: B. The customers are searched once.",
        ),
        f(
          sides(2),
          ko
            ? "손님을 바깥에 두면 셋을 다 들어야 합니다. 저마다 주문을 찾아 B 인지 봅니다."
            : "With the customers outside, we take all three and search the orders each time for a B.",
        ),
        f(
          sides(2, true),
          ko
            ? "손님이 10만 명이고 찾는 주문이 열 건이면 열 번과 10만 번입니다. 바깥은 적은 쪽이 좋습니다."
            : "With 100,000 customers and ten orders to look for: ten lookups or 100,000. Fewer is better.",
        ),
      ],
    },
  ];
}

export function describe(s: LoopState): string {
  if (s.view === "walk")
    return `${s.by} | at ${s.at < 0 ? "-" : ORDERS[s.at].id} | work ${workUpTo(s.seen, s.by)} | rows ${rowsUpTo(s.seen).join(" ") || "-"}${s.at < 0 && s.seen ? " | done" : ""}`;
  const parts = [`orders outside ${outerRows("orders", s.big)}`];
  if (s.shown === 2) parts.push(`customers outside ${outerRows("customers", s.big)}`);
  return `sides ${s.shown}${s.shown ? ` | ${parts.join(" | ")}` : ""}`;
}
