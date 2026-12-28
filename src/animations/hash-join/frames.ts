// 해시 조인 (DB-010): 한쪽 표로 해시 표를 만들고, 다른 쪽 표를 읽으며 칸 하나씩만 본다. 짝이 없는 줄 남기기, 메모리보다 클 때 조각내기.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { CUSTOMERS, ORDERS, equal, type Customer, type Order } from "../join-pairs-rows/shop";

export const SLOTS = 4;
export const slotOf = (id: number): number => id % SLOTS;

/** 손님 표로 만든 해시 표: 칸마다 그 칸에 들어간 손님들 */
export function build(customers: readonly Customer[]): Customer[][] {
  const slots: Customer[][] = Array.from({ length: SLOTS }, () => []);
  for (const c of customers) slots[slotOf(c.id)].push(c);
  return slots;
}

export interface Probe {
  /** 본 칸. 번호가 없으면 보지 않는다 */
  slot: number | null;
  found: Customer | null;
}

/** 주문 하나를 들고 제 칸만 본다 */
export function probe(o: Order, slots: readonly Customer[][]): Probe {
  if (o.customer === null) return { slot: null, found: null };
  const slot = slotOf(o.customer);
  return { slot, found: slots[slot].find((c) => equal(o.customer, c.id) === true) ?? null };
}

/** 셋째 시나리오: 번호만 있는 손님 여섯과 주문 넷. 메모리에는 손님 셋까지 들어간다 */
export const MANY = [1, 2, 3, 4, 5, 6] as const;
export const ASKS = [1, 4, 3, 2] as const;
export const ROOM = 3;
/** 홀수면 조각 0, 짝수면 조각 1 */
export const pieceOf = (id: number): 0 | 1 => (id % 2 ? 0 : 1);

export type HashState =
  | {
      view: "table";
      keep: "inner" | "full";
      /** 손님을 칸에 넣었나 */
      built: boolean;
      /** 지금 든 주문의 자리. 없으면 -1 */
      at: number;
      /** 앞에서부터 이만큼의 주문을 물었다 */
      seen: number;
      /** 다 물은 뒤 짝이 없던 손님까지 내보냈나 */
      swept: boolean;
    }
  | {
      view: "pieces";
      /** 0 시작, 1 손님을 가름, 2 주문을 가름, 3 둘째 조각을 올림, 4 둘째 조각까지 물음 */
      step: 0 | 1 | 2 | 3 | 4;
    };

type TableState = Extract<HashState, { view: "table" }>;

/** 지금까지 짝이 된 적이 있는 손님의 번호 */
export function matchedIds(s: TableState): Set<number> {
  const slots = build(CUSTOMERS);
  return new Set(
    ORDERS.slice(0, s.seen).flatMap((o) => {
      const hit = probe(o, slots).found;
      return hit ? [hit.id] : [];
    }),
  );
}

export interface OutRow {
  order: Order | null;
  customer: Customer | null;
}

/** 지금까지 나온 줄 */
export function outRows(s: TableState): OutRow[] {
  const slots = build(CUSTOMERS);
  const rows: OutRow[] = [];
  for (const order of ORDERS.slice(0, s.seen)) {
    const customer = probe(order, slots).found;
    if (customer || s.keep === "full") rows.push({ order, customer });
  }
  if (s.swept) {
    const met = matchedIds(s);
    for (const customer of CUSTOMERS)
      if (!met.has(customer.id)) rows.push({ order: null, customer });
  }
  return rows;
}

export function scenarios(locale: Locale): Scenario<HashState>[] {
  const ko = locale === "ko";
  const f = (state: HashState, caption: string): Frame<HashState> => ({ state, caption });
  const table = (
    keep: "inner" | "full",
    built: boolean,
    at: number,
    seen: number,
    swept = false,
  ): HashState => ({ view: "table", keep, built, at, seen, swept });
  const pieces = (step: 0 | 1 | 2 | 3 | 4): HashState => ({ view: "pieces", step });
  return [
    {
      label: ko ? "만들고 찾기" : "Build, then probe",
      frames: [
        f(
          table("inner", false, -1, 0),
          ko
            ? "작은 쪽인 손님 표부터 읽습니다. 번호를 4로 나눈 나머지가 넣을 칸의 번호입니다."
            : "We read the smaller table first: the customers. The slot is the number modulo 4.",
        ),
        f(
          table("inner", true, -1, 0),
          ko
            ? "1번은 1번 칸, 2번은 2번 칸, 3번은 3번 칸에 넣습니다. 해시 표가 만들어졌습니다."
            : "Number 1 goes to slot 1, 2 to slot 2 and 3 to slot 3. The hash table is ready.",
        ),
        f(
          table("inner", true, 0, 1),
          ko
            ? "이제 주문을 읽습니다. A 의 1은 1번 칸입니다. 그 칸만 보고 민지를 찾습니다."
            : "Now we read the orders. A has number 1, so we look in slot 1 only and find Mia.",
        ),
        f(
          table("inner", true, 1, 2),
          ko
            ? "B 의 2는 2번 칸입니다. 다른 칸은 보지 않고 준호를 찾습니다."
            : "B has number 2, so it is slot 2. We find Jon without looking at any other slot.",
        ),
        f(
          table("inner", true, 2, 3),
          ko
            ? "C 의 1은 다시 1번 칸입니다. 손님 표를 또 읽을 필요는 없습니다."
            : "C has number 1, so it is slot 1 again. There is no need to read the customers again.",
        ),
        f(
          table("inner", true, 3, 4),
          ko
            ? "D 는 번호가 없으니 같은 것이 있을 수 없습니다. 칸을 보지 않고 넘어갑니다."
            : "D has no number, so nothing can be equal to it. We move on without looking.",
        ),
        f(
          table("inner", true, -1, 4),
          ko
            ? "끝났습니다. 두 표를 한 번씩만 읽었으니 3 + 4 = 일곱 줄이고, 칸은 세 번 봤습니다."
            : "Done. Each table was read once, 3 + 4 = 7 rows in all, and we looked in a slot three times.",
        ),
      ],
    },
    {
      label: ko ? "짝이 없는 줄도 남기면" : "Keeping the rest",
      frames: [
        f(
          table("full", true, -1, 0),
          ko
            ? "이번에는 양쪽을 다 남깁니다. 칸에 든 손님마다 짝이 있었는지 적을 자리를 둡니다."
            : "Now we keep both sides. Each customer in a slot gets a mark: any partner yet?",
        ),
        f(
          table("full", true, 0, 1),
          ko
            ? "A 를 물어 민지를 찾았습니다. 결과에 적고, 민지에 '짝 있음' 이라고 표시합니다."
            : "We ask for A and find Mia. The pair goes into the result, and Mia gets a mark.",
        ),
        f(
          table("full", true, 1, 2),
          ko
            ? "B 를 물어 준호를 찾고, 준호에도 표시합니다."
            : "We ask for B, find Jon, and mark Jon as well.",
        ),
        f(
          table("full", true, 2, 3),
          ko
            ? "C 의 짝은 또 민지입니다. 표시는 이미 있으니 결과만 한 줄 늘어납니다."
            : "C is paired with Mia again. The mark is there already, so only the result grows.",
        ),
        f(
          table("full", true, 3, 4),
          ko
            ? "D 는 짝이 없습니다. 바로 알 수 있으니, 그 자리에서 이름을 NULL 로 채워 내보냅니다."
            : "D has no partner. We know that at once, so D goes out right away with NULL as the name.",
        ),
        f(
          table("full", true, -1, 4, true),
          ko
            ? "주문이 끝나면 칸을 한 번 훑습니다. 짝이 없던 서연은 주문 번호를 NULL 로 채워 나옵니다."
            : "After the last order, we go through the slots. Sue had no partner and comes out with NULL as the order.",
        ),
      ],
    },
    {
      label: ko ? "메모리보다 크면" : "Too big for memory",
      frames: [
        f(
          pieces(0),
          ko
            ? "손님이 여섯인데 메모리에는 셋만 들어갑니다. 주문 상자의 숫자도 손님 번호입니다."
            : "Six customers, but memory has room for three. The orders show their customer's number too.",
        ),
        f(
          pieces(1),
          ko
            ? "번호가 홀수인 손님만 메모리에 넣고, 짝수인 손님은 디스크에 적어 둡니다."
            : "Only the odd customers go into memory. The even ones are written to disk for later.",
        ),
        f(
          pieces(2),
          ko
            ? "주문도 같은 규칙으로 가릅니다. 홀수는 바로 묻고, 짝수는 디스크에 적어 둡니다."
            : "The orders are split by the same rule. Odd ones are asked now, even ones go to disk.",
        ),
        f(
          pieces(3),
          ko
            ? "홀수를 마쳤으니 메모리를 비우고, 디스크에 둔 짝수 손님을 올립니다."
            : "The odd ones are finished. We clear the memory and load the even customers from disk.",
        ),
        f(
          pieces(4),
          ko
            ? "적어 둔 짝수 주문을 읽어 묻습니다. 같은 번호는 늘 같은 조각에 있어 놓치지 않습니다."
            : "Then we ask for the even orders. Equal numbers always share a piece, so none is missed.",
        ),
      ],
    },
  ];
}

export function describe(s: HashState): string {
  if (s.view === "pieces") return `pieces ${s.step}`;
  const rows = outRows(s).map((r) => `${r.order?.id ?? "-"}${r.customer?.id ?? "-"}`);
  const marks = s.keep === "full" ? ` | marked ${[...matchedIds(s)].join(" ") || "-"}` : "";
  return `${s.keep} | ${s.built ? "built" : "empty"} | at ${s.at < 0 ? "-" : ORDERS[s.at].id} | seen ${s.seen}${marks} | rows ${rows.join(" ") || "-"}`;
}
