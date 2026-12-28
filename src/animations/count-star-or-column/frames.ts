// count 는 무엇을 세는가 (DB-002). 줄, 빈칸이 아닌 값, 서로 다른 값. 조건에 맞는 것만 세기, 주문이 없는 손님.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  CUSTOMERS,
  ORDERS,
  join,
  sameCustomer,
  type Customer,
  type Joined,
  type Order,
} from "@/animations/join-pairs-rows/shop";
import { groupBy, type Group } from "../group-by-piles/groups";

export const countAll = (rows: readonly unknown[]): number => rows.length;
export const countOf = (values: readonly unknown[]): number =>
  values.filter((v) => v !== null).length;
export const countDistinct = (values: readonly unknown[]): number =>
  new Set(values.filter((v) => v !== null)).size;

export const numbers = (): (number | null)[] => ORDERS.map((o) => o.customer);
/** CASE WHEN 배달 THEN 1 END: 맞지 않으면 빈칸이 된다 */
export const oneIf = (): (1 | null)[] => ORDERS.map((o) => (o.delivery ? 1 : null));

/** LEFT JOIN 의 결과. 서연의 줄은 주문 쪽이 비어 있다 */
export const joined = (): Joined<Customer, Order>[] =>
  join(CUSTOMERS, ORDERS, (c, o) => sameCustomer(o, c), "left");
export const byName = (): Group<Joined<Customer, Order>>[] =>
  groupBy(joined(), (r) => [r.left!.id]);

export type CountState =
  | { view: "three"; step: 0 | 1 | 2 | 3 }
  | { view: "if"; step: "table" | "wrong" | "case" | "right" | "filter" }
  | { view: "empty"; step: "joined" | "grouped" | "star" | "column" };

export function scenarios(locale: Locale): Scenario<CountState>[] {
  const ko = locale === "ko";
  const f = (state: CountState, caption: string): Frame<CountState> => ({ state, caption });
  return [
    {
      label: ko ? "셋이 세는 것" : "Three ways to count",
      frames: [
        f(
          { view: "three", step: 0 },
          ko
            ? "주문이 넷 있습니다. D 는 비회원의 주문이라 손님 칸이 비어 있습니다."
            : "There are four orders. D came from a guest, so its customer number is blank.",
        ),
        f(
          { view: "three", step: 1 },
          ko
            ? "count(*) 는 줄을 셉니다. 빈칸이 있어도 한 줄은 한 줄이라 4 입니다."
            : "count(*) counts rows. A row with a blank in it is still a row, so the answer is 4.",
        ),
        f(
          { view: "three", step: 2 },
          ko
            ? "count(손님) 은 빈칸이 아닌 값을 셉니다. D 를 건너뛰어 3 입니다."
            : "count(customer) counts the values that are not blank. It skips D and gives 3.",
        ),
        f(
          { view: "three", step: 3 },
          ko
            ? "count(DISTINCT 손님) 은 서로 다른 값을 셉니다. 1 이 두 번 있으니 2 입니다."
            : "count(DISTINCT customer) counts different values. The 1 is there twice, so it gives 2.",
        ),
      ],
    },
    {
      label: ko ? "조건에 맞는 것만" : "Only the matching ones",
      frames: [
        f(
          { view: "if", step: "table" },
          ko
            ? "넷 가운데 배달이 몇 건인지 세려고 합니다. 배달 칸에는 참이나 거짓이 있습니다."
            : "How many of the four are deliveries? The delivery column says true or false.",
        ),
        f(
          { view: "if", step: "wrong" },
          ko
            ? "count(배달) 은 4 입니다. 거짓도 빈칸이 아니라 값이라 함께 세어 버립니다."
            : "count(delivery) gives 4. False is a value, not a blank, so it gets counted as well.",
        ),
        f(
          { view: "if", step: "case" },
          ko
            ? "배달이면 1, 아니면 빈칸인 열을 만듭니다. CASE WHEN 배달 THEN 1 END 입니다."
            : "Make a column with 1 for a delivery and a blank otherwise: CASE WHEN delivery THEN 1 END.",
        ),
        f(
          { view: "if", step: "right" },
          ko
            ? "이 열을 세면 빈칸을 건너뛰어 2 가 나옵니다. 맞는 답입니다."
            : "Count that column, and the blanks are skipped. It gives 2, which is right.",
        ),
        f(
          { view: "if", step: "filter" },
          ko
            ? "FILTER 를 붙이면 열을 만들지 않고도 맞는 줄만 셉니다. 답은 같은 2 입니다."
            : "With FILTER there is no need for the column. Only matching rows are counted: 2 again.",
        ),
      ],
    },
    {
      label: ko ? "주문이 없는 손님" : "No orders at all",
      frames: [
        f(
          { view: "empty", step: "joined" },
          ko
            ? "손님마다 몇 건인지 셉니다. LEFT JOIN 으로 이어 주문이 없는 서연도 한 줄 나왔습니다."
            : "How many orders per customer? After a LEFT JOIN, Sue has a row too, with no order in it.",
        ),
        f(
          { view: "empty", step: "grouped" },
          ko
            ? "손님별로 묶습니다. 서연의 무리에도 줄이 하나 있습니다. 주문 칸이 빈 줄입니다."
            : "Group by customer. Sue's group has one row as well, the one with the blank order.",
        ),
        f(
          { view: "empty", step: "star" },
          ko
            ? "count(*) 로 세면 서연이 1건입니다. 주문 칸이 비어 있어도 줄은 줄이라서입니다."
            : "With count(*), Sue gets 1. Even with a blank order, a row is a row.",
        ),
        f(
          { view: "empty", step: "column" },
          ko
            ? "count(주문) 으로 세면 빈칸을 건너뛰어 0건입니다. 이것이 맞는 답입니다."
            : "With count(o.id), the blank is skipped, and Sue gets 0. That is the right answer.",
        ),
      ],
    },
  ];
}

export function describe(s: CountState): string {
  if (s.view === "three")
    return [
      "orders " + ORDERS.map((o) => `${o.id}:${o.customer ?? "NULL"}`).join(" "),
      ...[
        `count(*) ${countAll(ORDERS)}`,
        `count(customer) ${countOf(numbers())}`,
        `count(DISTINCT customer) ${countDistinct(numbers())}`,
      ].slice(0, s.step),
    ].join(" | ");
  if (s.view === "if") {
    const said = {
      table: "",
      wrong: ` | count(delivery) ${countOf(ORDERS.map((o) => o.delivery))}`,
      case: ` | ${oneIf()
        .map((x) => x ?? "NULL")
        .join(" ")}`,
      right: ` | count(CASE) ${countOf(oneIf())}`,
      filter: ` | FILTER ${ORDERS.filter((o) => o.delivery).length}`,
    };
    return `delivery ${ORDERS.map((o) => (o.delivery ? "T" : "F")).join(" ")}${said[s.step]}`;
  }
  const groups = byName();
  const n = (g: Group<Joined<Customer, Order>>) =>
    s.step === "star"
      ? ` ${countAll(g.rows)}`
      : s.step === "column"
        ? ` ${countOf(g.rows.map((r) => r.right))}`
        : "";
  return s.step === "joined"
    ? `joined ${joined()
        .map((r) => `${r.left!.en}-${r.right?.id ?? "NULL"}`)
        .join(" ")}`
    : `${s.step} ${groups.map((g) => `${g.rows[0].left!.en}[${g.rows.map((r) => r.right?.id ?? "NULL").join(",")}]${n(g)}`).join(" ")}`;
}
