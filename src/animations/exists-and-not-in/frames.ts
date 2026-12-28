// 있는지만 묻기: EXISTS 와 NOT EXISTS, 그리고 NOT IN 에 NULL 이 낄 때 (DB-001).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  CUSTOMERS,
  ORDERS,
  and,
  equal,
  join,
  not,
  sameCustomer,
  type Customer,
  type Truth,
} from "../join-pairs-rows/shop";

export type ExistsState =
  | { view: "join" }
  | {
      view: "scan";
      /** 짝이 있는 손님을 남기나, 없는 손님을 남기나 */
      want: "some" | "none";
      /** 지금 묻는 손님의 자리. 아직이면 -1 */
      who: number;
      /** 지금 손님까지 결과에 적었나 */
      written: boolean;
    }
  | {
      view: "list";
      /** 앞에서부터 이만큼 견줬다 */
      asked: number;
    }
  | { view: "all"; nulls: boolean };

/** 손님 하나가 앞에서부터 본 주문들과 그 답. 참을 만나면 거기서 멈춘다 */
export function lookFor(c: Customer): { answers: Truth[]; found: boolean } {
  const answers: Truth[] = [];
  for (const o of ORDERS) {
    const t = sameCustomer(o, c);
    answers.push(t);
    if (t === true) return { answers, found: true };
  }
  return { answers, found: false };
}

export const stays = (want: "some" | "none", c: Customer): boolean =>
  lookFor(c).found === (want === "some");

/** 주문에 적힌 손님 번호의 목록 */
export const listOf = (nulls: boolean): (number | null)[] =>
  ORDERS.map((o) => o.customer).filter((n) => nulls || n !== null);

/** id NOT IN (목록): 하나하나와 다른지 묻고 AND 로 잇는다 */
export const notIn = (id: number, list: readonly (number | null)[]): Truth =>
  list.map((n) => not(equal(id, n))).reduce<Truth>((a, b) => and(a, b), true);

export function scenarios(locale: Locale): Scenario<ExistsState>[] {
  const ko = locale === "ko";
  const f = (state: ExistsState, caption: string): Frame<ExistsState> => ({ state, caption });
  const scan = (want: "some" | "none", who: number, written = false): ExistsState => ({
    view: "scan",
    want,
    who,
    written,
  });
  const list = (asked: number): ExistsState => ({ view: "list", asked });
  return [
    {
      label: ko ? "하나라도 있으면" : "At least one",
      frames: [
        f(
          { view: "join" },
          ko
            ? "주문한 적이 있는 손님을 찾습니다. 조인하면 주문이 둘인 민지가 두 번 나옵니다."
            : "Which customers have ordered? A join lists Mia twice, once for each order.",
        ),
        f(
          scan("some", 0),
          ko
            ? "EXISTS 는 손님마다 '맞는 주문이 있는가' 만 묻습니다. 민지는 A 에서 바로 참입니다."
            : "EXISTS only asks each customer: is there a matching order? For Mia, A is true at once.",
        ),
        f(
          scan("some", 0, true),
          ko
            ? "하나면 되니 나머지는 볼 필요가 없습니다. 민지를 결과에 한 번 적습니다."
            : "One is enough, so there is no need to look at the rest. Mia is written once.",
        ),
        f(
          scan("some", 1, true),
          ko
            ? "준호는 A 가 거짓, B 가 참입니다. 찾았으니 역시 한 번 적습니다."
            : "For Jon, A is false and B is true. That is a match, so Jon is written once as well.",
        ),
        f(
          scan("some", 2, true),
          ko
            ? "서연은 넷을 다 보아도 참이 없습니다. 결과는 민지와 준호, 한 번씩입니다."
            : "For Sue, all four are checked and none is true. The result is Mia and Jon, once each.",
        ),
      ],
    },
    {
      label: ko ? "하나도 없으면" : "None at all",
      frames: [
        f(
          scan("none", -1),
          ko
            ? "이번에는 한 번도 주문하지 않은 손님입니다. NOT 을 붙여 NOT EXISTS 로 묻습니다."
            : "Now the customers who have never ordered. We put NOT in front: NOT EXISTS.",
        ),
        f(
          scan("none", 0, true),
          ko
            ? "민지는 A 에서 참이 나왔습니다. 맞는 주문이 하나라도 있으면 답에서 빠집니다."
            : "For Mia, A is true. One matching order is enough to be left out of the answer.",
        ),
        f(
          scan("none", 1, true),
          ko
            ? "준호는 A 가 거짓이지만 B 에서 참이 나왔습니다. 준호도 빠집니다."
            : "For Jon, A is false, but B is true. So Jon is left out as well.",
        ),
        f(
          scan("none", 2),
          ko
            ? "서연은 A, B, C 가 거짓이고 D 는 모름입니다. 참이 하나도 없습니다."
            : "For Sue, A, B and C are false and D is unknown. Not one of them is true.",
        ),
        f(
          scan("none", 2, true),
          ko
            ? "참인 주문이 없으니 서연이 답입니다. NULL 이 끼어 있어도 답이 나옵니다."
            : "With no true match, Sue is the answer. The NULL in D does not get in the way.",
        ),
      ],
    },
    {
      label: ko ? "NOT IN 에 NULL 이 끼면" : "NOT IN with a NULL",
      frames: [
        f(
          list(0),
          ko
            ? "같은 물음을 NOT IN 으로 써 봅니다. 서연의 3 이 주문에 적힌 번호들 가운데 없는가?"
            : "The same question with NOT IN: is Sue's 3 missing from the numbers in the orders?",
        ),
        f(
          list(3),
          ko
            ? "하나하나와 다른지 묻고 AND 로 잇는 것과 같습니다. 1, 2, 1 과는 다르니 참입니다."
            : "It means asking 'different?' for each number, joined by AND. For 1, 2 and 1 it is true.",
        ),
        f(
          list(4),
          ko
            ? "마지막은 NULL 입니다. 모르는 값과 다른지는 알 수 없으니, 전체의 답도 모름입니다."
            : "The last one is NULL. We cannot tell if 3 is different, so the whole answer is unknown.",
        ),
        f(
          { view: "all", nulls: true },
          ko
            ? "민지와 준호는 목록에 있어 거짓, 서연은 모름입니다. 참이 없으니 결과는 0줄입니다."
            : "Mia and Jon are in the list, so false. Sue is unknown. Nothing is true: no rows at all.",
        ),
        f(
          { view: "all", nulls: false },
          ko
            ? "목록에서 NULL 을 빼면 서연이 참이 됩니다. NOT EXISTS 는 빼지 않아도 됩니다."
            : "Take NULL out of the list, and Sue turns true. With NOT EXISTS there is no need to.",
        ),
      ],
    },
  ];
}

export function describe(s: ExistsState): string {
  const word = (t: Truth) => (t === null ? "?" : t ? "T" : "F");
  if (s.view === "join")
    return `join | ${join(CUSTOMERS, ORDERS, (c, o) => sameCustomer(o, c))
      .map((r) => r.left!.en)
      .join(" ")}`;
  if (s.view === "scan") {
    const done = CUSTOMERS.slice(0, s.written ? s.who + 1 : Math.max(s.who, 0));
    const now = s.who < 0 ? "-" : lookFor(CUSTOMERS[s.who]).answers.map(word).join("");
    return `${s.want} | who ${s.who} ${now} | result ${
      done
        .filter((c) => stays(s.want, c))
        .map((c) => c.en)
        .join(" ") || "-"
    }${s.written ? " | written" : ""}`;
  }
  if (s.view === "list") return `3 not in list | asked ${s.asked}`;
  return `not in, ${s.nulls ? "with" : "without"} NULL | ${CUSTOMERS.map((c) => word(notIn(c.id, listOf(s.nulls)))).join("")}`;
}
