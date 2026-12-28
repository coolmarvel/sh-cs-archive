// 병합 조인 (DB-010): 두 표를 잇는 열의 차례로 놓고 나란히 훑는다. 양쪽에 같은 값이 여럿일 때 되돌아가기, 정렬이 필요한 때와 아닌 때.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { CUSTOMERS, ORDERS } from "../join-pairs-rows/shop";

export interface Item {
  id: string;
  /** 잇는 열의 값. 비회원 주문은 비어 있다(NULL) */
  key: number | null;
}

/** 손님 번호 차례로 놓은 주문. 번호가 없는 것은 맨 뒤로 */
export const SORTED_ORDERS: readonly Item[] = ORDERS.map((o) => ({
  id: o.id,
  key: o.customer,
})).sort((a, b) => (a.key ?? Infinity) - (b.key ?? Infinity));
export const CUSTOMER_ITEMS: readonly Item[] = CUSTOMERS.map((c) => ({
  id: String(c.id),
  key: c.id,
}));
/** 쿠폰: 민지에게 둘, 준호에게 하나 */
export const COUPONS: readonly Item[] = [
  { id: "x", key: 1 },
  { id: "y", key: 1 },
  { id: "z", key: 2 },
];

export interface Place {
  /** 왼쪽(주문)에서 지금 가리키는 자리 */
  left: number;
  right: number;
  /** 같은 값이 시작된 오른쪽 자리. 되돌아갈 곳 */
  mark: number | null;
  /** 지금까지 나온 짝 */
  rows: readonly (readonly [number, number])[];
  /** 더 맞을 것이 없어 멈췄나 */
  over: boolean;
}

/** 병합 조인을 그대로 하며 지나간 모든 자리를 남긴다. 두 줄은 잇는 열의 차례로 놓여 있어야 한다 */
export function mergeJoin(left: readonly Item[], right: readonly Item[]): Place[] {
  const places: Place[] = [];
  const rows: [number, number][] = [];
  let l = 0;
  let r = 0;
  let mark: number | null = null;
  const note = (over = false) => places.push({ left: l, right: r, mark, rows: [...rows], over });
  note();
  while (l < left.length && r < right.length) {
    const a = left[l].key;
    const b = right[r].key;
    if (a === null || b === null) break;
    if (a < b) {
      l += 1;
      note();
    } else if (a > b) {
      r += 1;
      note();
    } else {
      mark = r;
      while (l < left.length && left[l].key === a) {
        r = mark;
        note();
        while (r < right.length && right[r].key === a) {
          rows.push([l, r]);
          note();
          if (right[r + 1]?.key !== a) break;
          r += 1;
        }
        l += 1;
      }
      mark = null;
      if (l < left.length && left[l].key !== null) note();
    }
  }
  l = Math.min(l, left.length - 1);
  r = Math.min(r, right.length - 1);
  note(true);
  return places;
}

export type MergeState =
  | ({ view: "walk"; other: "customers" | "coupons" } & Place)
  | {
      view: "time";
      /** 차례대로 놓인 표의 시간을 보였나 */
      inOrder: boolean;
      /** 뒤섞인 표를 꺼냈나 */
      mixed: boolean;
      /** 뒤섞인 표의 시간을 보였나 */
      timed: boolean;
    };

/** 주문 100만 건과 배송 100만 건을 주문 번호로 이은 시간(ms). PostgreSQL 19.0, 다섯 번 가운데 가장 빠른 값 */
export const TIMES = {
  inOrder: { merge: 394, hash: 784 },
  mixed: { merge: 1000, hash: 878 },
} as const;

/** 뒤섞인 표를 병합 조인할 때 두 표를 정렬하는 데 든 몫(ms). 정렬까지 한 시간에서 읽기만 한 시간을 뺐다 */
export const SORTING = 652;

export function scenarios(locale: Locale): Scenario<MergeState>[] {
  const ko = locale === "ko";
  const f = (state: MergeState, caption: string): Frame<MergeState> => ({ state, caption });
  const pick = (other: "customers" | "coupons") => {
    const places = mergeJoin(SORTED_ORDERS, other === "customers" ? CUSTOMER_ITEMS : COUPONS);
    return (left: number, right: number, rows: number, over = false): MergeState => {
      const found = places.findLast(
        (p) => p.left === left && p.right === right && p.rows.length === rows && p.over === over,
      );
      if (!found) throw new Error(`없는 자리 ${other} ${left} ${right} ${rows}`);
      return { view: "walk", other, ...found };
    };
  };
  const one = pick("customers");
  const many = pick("coupons");
  const time = (inOrder: boolean, mixed: boolean, timed: boolean): MergeState => ({
    view: "time",
    inOrder,
    mixed,
    timed,
  });
  return [
    {
      label: ko ? "나란히 훑기" : "Side by side",
      frames: [
        f(
          one(0, 0, 0),
          ko
            ? "두 표를 손님 번호 차례로 놓습니다. 번호가 없는 주문 D 는 맨 뒤로 보냅니다."
            : "We put both tables in order of customer number. Order D has none, so it goes last.",
        ),
        f(
          one(0, 0, 1),
          ko
            ? "맨 앞끼리 견줍니다. A 의 1과 민지의 1이 같으니 짝입니다."
            : "We compare the two in front. A has 1 and Mia has 1, so they are a pair.",
        ),
        f(
          one(1, 0, 2),
          ko
            ? "주문을 한 칸 옮깁니다. C 도 1이라 민지와 또 짝이 됩니다."
            : "We move on to the next order. C also has 1, so it is paired with Mia as well.",
        ),
        f(
          one(2, 0, 2),
          ko
            ? "다음 주문 B 는 2입니다. 민지의 1이 더 작으니, 이번에는 손님 쪽을 옮길 차례입니다."
            : "The next order, B, has 2. Mia's 1 is smaller, so now the customer side has to move.",
        ),
        f(
          one(2, 1, 3),
          ko
            ? "준호가 2입니다. B 와 짝이 됩니다. 두 쪽 다 앞으로만 갔습니다."
            : "Jon has 2 and is paired with B. Both sides have only ever moved forward.",
        ),
        f(
          one(3, 1, 3, true),
          ko
            ? "남은 주문은 번호가 없는 D 뿐입니다. 더 맞을 것이 없으니 서연을 보지 않고 끝납니다."
            : "Only D is left, and it has no number. Nothing more can match, so we stop before Sue.",
        ),
      ],
    },
    {
      label: ko ? "양쪽에 여럿이면" : "Several on both sides",
      frames: [
        f(
          many(0, 0, 0),
          ko
            ? "이번에는 쿠폰과 잇습니다. 1번 손님 민지는 주문도 둘, 쿠폰도 둘입니다."
            : "Now we join the orders with coupons. Customer 1, Mia, has two of each.",
        ),
        f(
          many(0, 1, 2),
          ko
            ? "A 는 x, y 와 짝이 됩니다. 1이 처음 나온 자리인 x 를 기억해 둡니다."
            : "A is paired with x and y. We remember x, the place where the 1s began.",
        ),
        f(
          many(1, 0, 2),
          ko
            ? "다음 주문 C 도 1입니다. 쿠폰 쪽을 기억해 둔 x 로 되돌립니다."
            : "The next order, C, has 1 as well. We take the coupon side back to x.",
        ),
        f(
          many(1, 1, 4),
          ko
            ? "C 도 x, y 와 짝이 됩니다. 되돌아간 덕분에 2 x 2 = 네 짝이 다 나왔습니다."
            : "C is paired with x and y too. Going back gave us all 2 x 2 = 4 pairs.",
        ),
        f(
          many(2, 2, 5),
          ko
            ? "B 는 2입니다. 이제 1을 다시 볼 일은 없으니 다음으로 나아가 z 와 짝이 됩니다."
            : "B has 2. The 1s are never needed again, so we go forward, and B is paired with z.",
        ),
        f(
          many(3, 2, 5, true),
          ko
            ? "D 는 번호가 없으니 맞을 쿠폰이 없습니다. 주문 넷에서 모두 다섯 짝이 나왔습니다."
            : "D has no number, so no coupon can match it. The four orders gave five pairs in all.",
        ),
      ],
    },
    {
      label: ko ? "정렬의 값" : "The price of sorting",
      frames: [
        f(
          time(false, false, false),
          ko
            ? "주문 100만 건과 배송 100만 건을 주문 번호로 잇습니다. 색인이 있어 번호 차례로 읽힙니다."
            : "A million orders and a million deliveries, joined by order number. Indexes give the order.",
        ),
        f(
          time(true, false, false),
          ko
            ? "나란히 훑기만 하는 병합 조인이 0.39초, 해시 표를 만드는 해시 조인이 0.78초였습니다."
            : "The merge join just walks along: 0.39 s. The hash join has a table to build: 0.78 s.",
        ),
        f(
          time(true, true, false),
          ko
            ? "이번에는 같은 줄이 뒤섞여 있고 색인도 없습니다. 병합 조인은 두 표를 먼저 정렬해야 합니다."
            : "Now the same rows are mixed up, with no index. The merge join must sort both tables first.",
        ),
        f(
          time(true, true, true),
          ko
            ? "정렬까지 하니 1.00초로, 0.88초인 해시 조인보다 늦습니다. 그 3분의 2가 정렬입니다."
            : "With sorting it takes 1.00 s, behind the hash join at 0.88 s. Two thirds of it is sorting.",
        ),
      ],
    },
  ];
}

export function describe(s: MergeState): string {
  if (s.view === "time")
    return `time ${s.inOrder ? "in order" : "-"}${s.mixed ? ` | mixed ${s.timed ? "timed" : "-"}` : ""}`;
  const right = s.other === "customers" ? CUSTOMER_ITEMS : COUPONS;
  const rows = s.rows.map(([l, r]) => `${SORTED_ORDERS[l].id}${right[r].id}`);
  return `${s.other} | at ${SORTED_ORDERS[s.left].id} ${right[s.right].id}${s.mark === null || s.mark === s.right ? "" : ` | mark ${right[s.mark].id}`} | rows ${rows.join(" ") || "-"}${s.over ? " | over" : ""}`;
}
