// NULL 은 무엇과도 같지 않다 (DB-001). 견준 답은 셋 가운데 하나, 조건은 참만 남긴다, 모름이 섞인 AND 와 OR.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ORDERS, and, equal, not, or, type Order, type Truth } from "../join-pairs-rows/shop";

export interface Compare {
  text: string;
  answer: Truth;
}

/** 장면이 차례로 묻는 다섯 가지 */
export const COMPARES: readonly Compare[] = [
  { text: "1 = 1", answer: equal(1, 1) },
  { text: "1 = 2", answer: equal(1, 2) },
  { text: "NULL = 1", answer: equal(null, 1) },
  { text: "NULL = NULL", answer: equal(null, null) },
  { text: "NULL IS NULL", answer: true },
];

export type Test = "is1" | "not1" | "isNull" | "distinct1";

export const TESTS: Record<Test, { text: string; ask: (o: Order) => Truth }> = {
  is1: { text: "= 1", ask: (o) => equal(o.customer, 1) },
  not1: { text: "<> 1", ask: (o) => not(equal(o.customer, 1)) },
  isNull: { text: "IS NULL", ask: (o) => o.customer === null },
  distinct1: { text: "IS DISTINCT FROM 1", ask: (o) => o.customer !== 1 },
};

/** 조건이 참인 주문만 남는다 */
export const kept = (test: Test): string[] =>
  ORDERS.filter((o) => TESTS[test].ask(o) === true).map((o) => o.id);

export const VALUES: readonly Truth[] = [true, false, null];
export const OPS = { AND: and, OR: or } as const;

/** 모름이 없는 칸(known), 한쪽만으로 정해지는 칸(decided), 정할 수 없는 칸(open) */
export function kindOf(op: keyof typeof OPS, a: Truth, b: Truth): "known" | "decided" | "open" {
  if (a !== null && b !== null) return "known";
  return OPS[op](a, b) === null ? "open" : "decided";
}

export type NullState =
  | { view: "compare"; shown: number }
  | { view: "filter"; test: Test; cut: boolean }
  | { view: "logic"; op: keyof typeof OPS; upTo: "known" | "decided" | "open" };

export function scenarios(locale: Locale): Scenario<NullState>[] {
  const ko = locale === "ko";
  const f = (state: NullState, caption: string): Frame<NullState> => ({ state, caption });
  const compare = (shown: number): NullState => ({ view: "compare", shown });
  const filter = (test: Test, cut = false): NullState => ({ view: "filter", test, cut });
  const logic = (op: "AND" | "OR", upTo: "known" | "decided" | "open"): NullState => ({
    view: "logic",
    op,
    upTo,
  });
  return [
    {
      label: ko ? "답은 셋 가운데 하나" : "One of three answers",
      frames: [
        f(
          compare(0),
          ko
            ? "NULL 은 '모르는 값' 이라는 표시입니다. 0 도 아니고 빈 글도 아닙니다."
            : "NULL marks a value we do not know. It is not 0, and it is not an empty text.",
        ),
        f(
          compare(2),
          ko
            ? "아는 값끼리 견주면 답은 둘 가운데 하나입니다. 1 = 1 은 참, 1 = 2 는 거짓입니다."
            : "Compare known values and there are two answers: 1 = 1 is true, 1 = 2 is false.",
        ),
        f(
          compare(3),
          ko
            ? "NULL = 1 은 모름입니다. 모르는 값이 1 일 수도 있고 아닐 수도 있습니다."
            : "NULL = 1 is unknown. The value we do not know may be 1, or it may not.",
        ),
        f(
          compare(4),
          ko
            ? "NULL = NULL 도 모름입니다. 모르는 값 둘이 서로 같은지도 알 수 없습니다."
            : "NULL = NULL is unknown too. We cannot tell whether two unknown values are the same.",
        ),
        f(
          compare(5),
          ko
            ? "비어 있는지는 IS NULL 로 묻습니다. 이 물음의 답은 늘 참이나 거짓입니다."
            : "To ask whether a value is missing, we use IS NULL. That is always true or false.",
        ),
      ],
    },
    {
      label: ko ? "조건은 참만 남긴다" : "Only true rows stay",
      frames: [
        f(
          filter("is1"),
          ko
            ? "손님이 1번인 주문을 찾습니다. A 와 C 는 참, B 는 거짓, D 는 모름입니다."
            : "We look for orders by customer 1. A and C are true, B is false, D is unknown.",
        ),
        f(
          filter("is1", true),
          ko
            ? "조건은 참인 줄만 남깁니다. 거짓과 모름이 함께 빠져 A 와 C 가 나옵니다."
            : "A condition keeps only the true rows. False and unknown both go, leaving A and C.",
        ),
        f(
          filter("not1"),
          ko
            ? "이번에는 1번이 '아닌' 주문입니다. B 는 참이 됐지만 D 는 또 모름입니다."
            : "Now the orders that are not by customer 1. B turns true, but D is unknown again.",
        ),
        f(
          filter("not1", true),
          ko
            ? "B 만 나옵니다. 1번인 것과 아닌 것을 합쳐도 셋이고, D 는 어느 쪽에도 없습니다."
            : "Only B comes out. The two answers together have three orders. D is in neither.",
        ),
        f(
          filter("isNull", true),
          ko
            ? "번호가 빈 주문은 IS NULL 로 찾습니다. D 가 나옵니다."
            : "To find orders with no number, we ask IS NULL. That gives D.",
        ),
        f(
          filter("distinct1", true),
          ko
            ? "IS DISTINCT FROM 은 NULL 도 값처럼 견줍니다. 1번이 아닌 B 와 D 가 다 나옵니다."
            : "IS DISTINCT FROM treats NULL like a value. Both B and D come out as not 1.",
        ),
      ],
    },
    {
      label: ko ? "모름이 섞인 셈" : "Unknown in the mix",
      frames: [
        f(
          logic("AND", "known"),
          ko
            ? "조건 둘을 AND 로 잇습니다. 세로가 첫째, 가로가 둘째 답입니다. 둘 다 참이어야 참입니다."
            : "Two conditions joined by AND: one down the side, one across. Both must be true.",
        ),
        f(
          logic("AND", "decided"),
          ko
            ? "거짓이 하나라도 있으면 거짓입니다. 모르는 쪽이 무엇이든 답이 같습니다."
            : "One false is enough for false. Whatever the unknown one is, the answer is the same.",
        ),
        f(
          logic("AND", "open"),
          ko
            ? "참 AND 모름은 모름입니다. 모르는 쪽이 참인지 거짓인지에 따라 답이 갈립니다."
            : "True AND unknown stays unknown. It depends on what the unknown one turns out to be.",
        ),
        f(
          logic("OR", "decided"),
          ko
            ? "OR 는 하나만 참이면 참입니다. 이번에는 참이 있으면 모르는 쪽을 볼 것이 없습니다."
            : "For OR, one true is enough. With a true, there is no need to look at the unknown.",
        ),
        f(
          logic("OR", "open"),
          ko
            ? "나머지는 모름입니다. 모름을 뒤집어도(NOT) 모름이라 '1번이 아닌' 에서도 D 가 빠졌습니다."
            : "The rest is unknown. NOT unknown is unknown too, which is why 'not 1' also missed D.",
        ),
      ],
    },
  ];
}

const letter = (t: Truth) => (t === null ? "?" : t ? "T" : "F");

export function describe(s: NullState): string {
  if (s.view === "compare")
    return (
      COMPARES.slice(0, s.shown)
        .map((c) => `${c.text}: ${letter(c.answer)}`)
        .join(" | ") || "0, empty text, NULL"
    );
  if (s.view === "filter")
    return `customer ${TESTS[s.test].text} | ${ORDERS.map((o) => `${o.id}${letter(TESTS[s.test].ask(o))}`).join(" ")}${s.cut ? ` | rows ${kept(s.test).join(" ")}` : ""}`;
  return `${s.op} | ${s.upTo}`;
}
