// 조인: 두 표의 줄을 짝짓는다 (DB-001). 번호로 이름 찾기, 모든 짝을 만들고 거르기, 같다가 아닌 조건.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { CUSTOMERS, ORDERS, join, sameCustomer, type Order, type Truth } from "./shop";

/** 값이 기준 이상이면 받는 덤 */
export interface Gift {
  id: string;
  ko: string;
  en: string;
  from: number;
}

export const GIFTS: readonly Gift[] = [
  { id: "drink", ko: "음료", en: "drink", from: 4 },
  { id: "cake", ko: "케이크", en: "cake", from: 6 },
];

export const earns = (o: Order, g: Gift): Truth => o.price >= g.from;

export type PairState =
  | {
      view: "look";
      /** 지금 들고 있는 주문의 자리. 없으면 -1 */
      at: number;
      /** 앞에서부터 이만큼의 주문을 봤다 */
      seen: number;
    }
  | {
      view: "grid";
      with: "customers" | "gifts";
      /** 짝을 만들었나 */
      made: boolean;
      /** 앞에서부터 이만큼의 주문에 답을 적었다 */
      judged: number;
      /** 참인 짝만 남겼나 */
      kept: boolean;
    };

export function scenarios(locale: Locale): Scenario<PairState>[] {
  const ko = locale === "ko";
  const f = (state: PairState, caption: string): Frame<PairState> => ({ state, caption });
  const look = (at: number, seen: number): PairState => ({ view: "look", at, seen });
  const grid = (
    other: "customers" | "gifts",
    made: boolean,
    judged: number,
    kept = false,
  ): PairState => ({ view: "grid", with: other, made, judged, kept });
  return [
    {
      label: ko ? "번호로 이름 찾기" : "From number to name",
      frames: [
        f(
          look(-1, 0),
          ko
            ? "주문 표에는 손님 번호만 있고, 이름은 손님 표에 있습니다. 둘을 이어 봅니다."
            : "The orders only hold a customer number. Names are in the other table. Let's join them.",
        ),
        f(
          look(0, 1),
          ko
            ? "주문 A 의 손님은 1번입니다. 손님 표에서 1번을 찾아 결과에 'A, 민지' 를 적습니다."
            : "Order A is for customer 1. We find number 1 among the customers and write 'A, Mia'.",
        ),
        f(
          look(1, 2),
          ko
            ? "B 의 손님은 2번입니다. 번호가 같은 줄은 준호입니다."
            : "B is for customer 2. The row with that number is Jon.",
        ),
        f(
          look(2, 3),
          ko
            ? "C 의 손님도 1번입니다. 손님 표에 한 줄뿐인 민지가 결과에는 두 번 나옵니다."
            : "C is for customer 1 as well. Mia has one row as a customer, but two in the result.",
        ),
        f(
          look(3, 4),
          ko
            ? "D 는 비회원 주문이라 번호가 비어 있습니다. 같은 번호가 없으니 결과에 없습니다."
            : "D came from a guest, so its number is empty. Nothing matches, and D is left out.",
        ),
        f(
          look(-1, 4),
          ko
            ? "결과는 세 줄입니다. 짝이 없던 주문 D 와, 주문한 적 없는 서연은 빠졌습니다."
            : "The result has three rows. Order D had no partner, and neither did Sue.",
        ),
      ],
    },
    {
      label: ko ? "모든 짝을 만들고 거르면" : "Every pair, then filter",
      frames: [
        f(
          grid("customers", false, 0),
          ko
            ? "조인의 뜻은 두 걸음입니다. 주문 넷을 세로로, 손님 셋을 가로로 놓습니다."
            : "A join means two steps. We put the four orders down the side and the three customers across.",
        ),
        f(
          grid("customers", true, 0),
          ko
            ? "첫 걸음은 짝을 모두 만드는 것입니다. 넷과 셋이니 열두 짝입니다."
            : "Step one is to make every pair. Four times three gives twelve.",
        ),
        f(
          grid("customers", true, 3),
          ko
            ? "둘째 걸음은 짝마다 '번호가 같은가' 를 묻는 것입니다. A, B, C 에서 참이 셋 나옵니다."
            : "Step two asks each pair: same number? For A, B and C, three of them are true.",
        ),
        f(
          grid("customers", true, 4),
          ko
            ? "D 는 번호가 비어 있어 같은지 알 수 없습니다. 셋 다 참도 거짓도 아닌 '모름' 입니다."
            : "D has no number, so we cannot tell. All three are neither true nor false but unknown.",
        ),
        f(
          grid("customers", true, 4, true),
          ko
            ? "참인 짝만 남깁니다. 남은 짝 셋이 그대로 결과의 세 줄입니다."
            : "Only the true pairs stay. Those three pairs are the three rows of the result.",
        ),
      ],
    },
    {
      label: ko ? "'같다' 가 아닌 조건" : "Not just 'equal'",
      frames: [
        f(
          grid("gifts", false, 0),
          ko
            ? "조건이 꼭 '같다' 일 필요는 없습니다. 이번에는 주문의 값으로 덤을 붙입니다."
            : "The condition need not be 'equal'. This time we add gifts by the price of the order.",
        ),
        f(
          grid("gifts", true, 0),
          ko
            ? "음료는 값이 4 이상, 케이크는 6 이상이면 받습니다. 짝은 4 x 2 = 여덟입니다."
            : "A drink comes with 4 or more, a cake with 6 or more. That makes 4 x 2 = 8 pairs.",
        ),
        f(
          grid("gifts", true, 4),
          ko
            ? "여섯 짝이 참입니다. 값이 7 인 B 와 6 인 D 는 둘 다 받습니다."
            : "Six pairs are true. B at 7 and D at 6 get both gifts.",
        ),
        f(
          grid("gifts", true, 4, true),
          ko
            ? "주문은 넷인데 결과는 여섯 줄입니다. 조인은 짝마다 한 줄을 만들기 때문입니다."
            : "Four orders, but six rows. That is because a join makes one row for each pair.",
        ),
      ],
    },
  ];
}

/** 결과의 줄을 "A1" 처럼 짧게 */
export const resultOf = (other: "customers" | "gifts"): string[] =>
  other === "customers"
    ? join(ORDERS, CUSTOMERS, sameCustomer).map((r) => `${r.left!.id}${r.right!.id}`)
    : join(ORDERS, GIFTS, earns).map((r) => `${r.left!.id}-${r.right!.id}`);

export function describe(s: PairState): string {
  if (s.view === "look") {
    const seen = ORDERS.slice(0, s.seen);
    const rows = join(seen, CUSTOMERS, sameCustomer).map((r) => `${r.left!.id}${r.right!.id}`);
    return `at ${s.at < 0 ? "-" : ORDERS[s.at].id} | result ${rows.join(" ") || "-"}${s.seen === 4 && s.at < 0 ? " | done" : ""}`;
  }
  return `${s.with} | ${s.made ? "pairs" : "empty"} | judged ${s.judged}${s.kept ? ` | kept ${resultOf(s.with).join(" ")}` : ""}`;
}
