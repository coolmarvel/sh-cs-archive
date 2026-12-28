// 묶는 두 방법 (DB-002): 해시 표에서 무리마다 줄 하나를 고쳐 가기, 차례대로 세워 이웃끼리 묶기, 무리의 수에 따라 갈리는 시간.
// 시간은 PostgreSQL 19.0 에서 잰 값이다. 주문 100만 건, 일꾼 하나, 작업 메모리 4MB, 표는 메모리에 올린 뒤.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ORDERS, type Order } from "@/animations/join-pairs-rows/shop";

/** 무리 하나의 이름표와 지금까지의 합계 */
export interface Total {
  customer: number | null;
  sum: number;
}

/** 해시로 묶기: 읽은 줄마다 제 무리의 줄을 찾아 고친다. 표에는 무리의 수만큼 줄이 남는다 */
export function hashAfter(read: number): { totals: Total[]; hit: number; fresh: boolean } {
  const totals: Total[] = [];
  let hit = -1;
  let fresh = false;
  for (const o of ORDERS.slice(0, read)) {
    hit = totals.findIndex((t) => t.customer === o.customer);
    fresh = hit < 0;
    if (fresh) hit = totals.push({ customer: o.customer, sum: o.price }) - 1;
    else totals[hit].sum += o.price;
  }
  return { totals, hit, fresh };
}

/** 손님 번호 차례로 세운 주문. 빈칸은 맨 뒤로 보낸다(PostgreSQL 의 기본) */
export const IN_ORDER: readonly Order[] = [...ORDERS].sort(
  (a, b) => (a.customer ?? Number.MAX_VALUE) - (b.customer ?? Number.MAX_VALUE),
);

/** 정렬해서 묶기: 지금 무리 하나만 들고 있다가 번호가 바뀌면 내보낸다. read 가 줄 수를 넘으면 끝까지 읽은 것이다 */
export function sortAfter(read: number): { holding: Total | null; out: Total[]; pushed: boolean } {
  const out: Total[] = [];
  let holding: Total | null = null;
  let pushed = false;
  for (const o of IN_ORDER.slice(0, read)) {
    pushed = holding !== null && holding.customer !== o.customer;
    if (holding && !pushed) holding.sum += o.price;
    else {
      if (holding) out.push(holding);
      holding = { customer: o.customer, sum: o.price };
    }
  }
  if (read > IN_ORDER.length && holding) {
    out.push(holding);
    holding = null;
    pushed = true;
  }
  return { holding, out, pushed };
}

export const WAYS = ["hash", "sort"] as const;
export type Way = (typeof WAYS)[number];
export const GROUPS = [10, 100_000, 1_000_000] as const;
export type Groups = (typeof GROUPS)[number];

/** 주문 100만 건을 묶은 시간(ms). 방법을 하나씩만 쓰게 해 다섯 번 잰 가운데 가장 빠른 값 */
export const TIMES: Record<Groups, Record<Way, number>> = {
  10: { hash: 156, sort: 343 },
  100_000: { hash: 272, sort: 415 },
  1_000_000: { hash: 686, sort: 564 },
};

export const faster = (g: Groups): Way => (TIMES[g].hash < TIMES[g].sort ? "hash" : "sort");

export type GroupingState =
  | { view: "hash"; read: number; done: boolean }
  | { view: "sort"; sorted: boolean; read: number }
  | { view: "time"; groups: Groups | 0 };

export function scenarios(locale: Locale): Scenario<GroupingState>[] {
  const ko = locale === "ko";
  const f = (state: GroupingState, caption: string): Frame<GroupingState> => ({ state, caption });
  const hash = (read: number, done = false): GroupingState => ({ view: "hash", read, done });
  const sort = (sorted: boolean, read: number): GroupingState => ({ view: "sort", sorted, read });
  const time = (groups: Groups | 0): GroupingState => ({ view: "time", groups });
  return [
    {
      label: ko ? "해시로 묶기" : "By hashing",
      frames: [
        f(
          hash(0),
          ko
            ? "빈 표를 하나 들고 시작합니다. 손님 번호마다 줄을 하나씩 둘 표입니다."
            : "We start with an empty table. It will get one row for each customer number.",
        ),
        f(
          hash(1),
          ko
            ? "A 는 1번입니다. 표에 1번이 없으니 새 줄을 만들고 5 를 적습니다."
            : "A is from customer 1. The table has no row for 1, so we add one and write 5.",
        ),
        f(
          hash(2),
          ko ? "B 는 2번입니다. 이것도 새 줄입니다." : "B is from customer 2. Another new row.",
        ),
        f(
          hash(3),
          ko
            ? "C 는 1번입니다. 있던 줄에 4 를 더해 9 로 고칩니다. 주문 자체는 남겨 두지 않습니다."
            : "C is from customer 1 again. We add 4 to that row, making 9. The order itself is not kept.",
        ),
        f(
          hash(4),
          ko
            ? "D 는 번호가 비어 있습니다. 빈칸도 한 무리라 줄을 하나 받습니다."
            : "D has no number. Blanks form a group too, so they get a row.",
        ),
        f(
          hash(4, true),
          ko
            ? "다 읽고 나서야 세 줄을 내보냅니다. 더 올 줄이 있는 동안은 어느 합계도 끝난 것이 아닙니다."
            : "Only now do the three rows go out. While rows are still coming, no sum is final.",
        ),
      ],
    },
    {
      label: ko ? "정렬해서 묶기" : "By sorting",
      frames: [
        f(
          sort(false, 0),
          ko
            ? "같은 주문 넷입니다. 이번에는 합계를 하나만 들고 묶어 보겠습니다."
            : "The same four orders. This time we want to hold just one sum at a time.",
        ),
        f(
          sort(true, 0),
          ko
            ? "먼저 손님 번호 차례로 세웁니다. 같은 번호끼리 이웃이 됩니다. 빈칸은 맨 뒤로 보냈습니다."
            : "First we line them up by customer number, so equal numbers sit together. Blanks go last.",
        ),
        f(
          sort(true, 1),
          ko ? "A 를 읽습니다. 1번의 합계는 5 입니다." : "We read A. The sum for customer 1 is 5.",
        ),
        f(
          sort(true, 2),
          ko ? "C 도 1번입니다. 더해서 9 입니다." : "C is from customer 1 as well. That makes 9.",
        ),
        f(
          sort(true, 3),
          ko
            ? "B 는 2번입니다. 번호가 바뀌었으니 1번은 더 나오지 않습니다. 9 를 내보냅니다."
            : "B is from customer 2. The number has changed, so there is no more of 1. Out goes the 9.",
        ),
        f(
          sort(true, 4),
          ko
            ? "D 는 빈칸입니다. 2번도 끝났으니 7 을 내보냅니다."
            : "D is blank. Customer 2 is finished too, so the 7 goes out.",
        ),
        f(
          sort(true, 5),
          ko
            ? "더 읽을 줄이 없으니 마지막 6 도 내보냅니다. 결과는 번호 차례로 나왔습니다."
            : "No rows are left, so the last sum, 6, goes out. The result came out in order.",
        ),
      ],
    },
    {
      label: ko ? "무리의 수와 시간" : "Groups and time",
      frames: [
        f(
          time(0),
          ko
            ? "이번에는 주문 100만 건입니다. 무리의 수를 바꿔 가며 두 방법의 시간을 쟀습니다."
            : "Now a million orders. We changed the number of groups and timed both ways.",
        ),
        f(
          time(10),
          ko
            ? "무리가 열 개면 해시가 두 배 넘게 빠릅니다. 표에 열 줄만 두면 되고, 세울 일도 없습니다."
            : "With ten groups, hashing is over twice as fast: a table of ten rows, and nothing to sort.",
        ),
        f(
          time(100_000),
          ko
            ? "10만 개로 늘려도 해시가 앞섭니다. 표가 커졌지만 아직 메모리에 다 들어갑니다."
            : "With 100,000 groups, hashing still wins. The table has grown, but it fits in memory.",
        ),
        f(
          time(1_000_000),
          ko
            ? "100만 개면 뒤집힙니다. 표가 메모리를 넘쳐, 못 담은 줄을 디스크에 적었다가 나중에 묶습니다."
            : "With a million it flips. The table outgrows memory, so rows go to disk and are grouped later.",
        ),
      ],
    },
  ];
}

const totals = (list: readonly Total[]) =>
  list.map((t) => `${t.customer ?? "NULL"}=${t.sum}`).join(" ") || "-";

export function describe(s: GroupingState): string {
  if (s.view === "hash")
    return `read ${s.read}${s.done ? " done" : ""} | ${totals(hashAfter(s.read).totals)}`;
  if (s.view === "sort") {
    const { holding, out } = sortAfter(s.read);
    return `${s.sorted ? "in order" : "as written"} ${s.read} | hold ${holding ? totals([holding]) : "-"} | out ${totals(out)}`;
  }
  if (!s.groups) return "ask";
  const t = TIMES[s.groups];
  return `${s.groups} groups | hash ${t.hash} sort ${t.sort}`;
}
