// 충돌과 사슬 (DSA-006). 같은 칸을 받은 키는 뒤에 잇는다. 얼마나 자주 부딪히는지와 몰렸을 때 무엇이 느려지는지도 센다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { entryOf, find, put, sumOf, tableOf, type Table } from "../hash-table-slots/hash";

export const SLOTS = 8;
export const FIRST = ["fig", "kiwi", "pear"] as const;
/** 하나씩 넣어 보는 키. 마지막 하나가 부딪힌다 */
export const DRAWN = ["cherry", "mango", "lime", "pear", "apple"] as const;
export const SIX = ["pear", "peach", "mango", "lemon", "kiwi", "fig"] as const;
export const PILE = 3;

/** 키 n 개가 서로 다른 칸에 들 가능성 */
export const noHit = (n: number, slots: number) =>
  Array.from({ length: n }, (_, i) => (slots - i) / slots).reduce((a, b) => a * b, 1);

export interface CollisionState {
  kind: "chain" | "odds" | "pile";
  table: Table;
  key: string | null;
  slot: number | null;
  /** 사슬에서 견준 키의 수 */
  seen: number;
  result: "hit" | "put" | "found" | null;
  /** 아직 한 번도 부딪히지 않았을 가능성 */
  odds: number | null;
}

export function scenarios(locale: Locale): Scenario<CollisionState>[] {
  const ko = locale === "ko";
  const f = (
    kind: CollisionState["kind"],
    table: Table,
    s: Partial<CollisionState>,
    caption: string,
  ): Frame<CollisionState> => ({
    state: { kind, table, key: null, slot: null, seen: 0, result: null, odds: null, ...s },
    caption,
  });
  const first = tableOf(
    FIRST.map((k) => entryOf(k)),
    SLOTS,
  );
  const plum = entryOf("plum");
  const linked = put(first, plum);
  const slot = sumOf("plum") % SLOTS;
  const drawn = (n: number) =>
    tableOf(
      DRAWN.slice(0, n).map((k) => entryOf(k)),
      SLOTS,
    );
  const odds = (n: number, caption: string) =>
    f(
      "odds",
      drawn(n),
      {
        key: DRAWN[n - 1],
        slot: sumOf(DRAWN[n - 1]) % SLOTS,
        result: "put",
        odds: noHit(n, SLOTS),
      },
      caption,
    );
  const spread = tableOf(
    SIX.map((k) => entryOf(k)),
    SLOTS,
  );
  const pile = tableOf(
    SIX.map((k) => entryOf(k, PILE)),
    SLOTS,
  );
  const far = find(pile, "fig", PILE);
  return [
    {
      label: ko ? "사슬로 잇기" : "A chain",
      frames: [
        f(
          "chain",
          first,
          { key: "plum" },
          ko
            ? "plum 을 넣으려 합니다. 더하면 62 이고, 8 로 나눈 나머지는 6 입니다."
            : "We want to put in plum. It adds up to 62, and dividing by 8 leaves 6.",
        ),
        f(
          "chain",
          first,
          { key: "plum", slot, seen: 1, result: "hit" },
          ko
            ? "그런데 6번 칸에는 벌써 fig 가 있습니다. 이런 일을 충돌이라고 합니다."
            : "But fig is already in cell 6. This is called a collision.",
        ),
        f(
          "chain",
          linked,
          { key: "plum", slot, seen: 1, result: "put" },
          ko
            ? "fig 뒤에 plum 을 잇습니다. 한 칸에 이어진 이 줄이 사슬입니다."
            : "plum is linked behind fig. A row of keys on one cell is called a chain.",
        ),
        f(
          "chain",
          linked,
          { key: "plum", slot, seen: 1 },
          ko
            ? "이제 plum 을 찾습니다. 6번 칸의 첫 키는 fig 라서 아닙니다."
            : "Now we look for plum. The first key in cell 6 is fig, so that is not it.",
        ),
        f(
          "chain",
          linked,
          { key: "plum", slot, seen: find(linked, "plum").seen, result: "found" },
          ko
            ? "다음 키가 plum 입니다. 두 번 견주어 찾았습니다."
            : "The next key is plum. Two comparisons were enough to find it.",
        ),
      ],
    },
    {
      label: ko ? "얼마나 자주" : "How often",
      frames: [
        odds(
          1,
          ko
            ? "키는 여덟 칸에 고르게 간다고 합시다. 첫 키 cherry 는 부딪힐 상대가 없습니다."
            : "Say every cell is equally likely for any key. The first one, cherry, has nothing to hit.",
        ),
        odds(
          2,
          ko
            ? "둘째 키가 빈 칸으로 갈 가능성은 8분의 7, 약 88% 입니다."
            : "The second key lands in a free cell with a chance of 7 in 8, about 88%.",
        ),
        odds(
          3,
          ko
            ? "셋째는 8분의 6 입니다. 여기까지 다 피할 가능성은 둘을 곱한 약 66% 입니다."
            : "For the third it is 6 in 8. Multiplied, the chance of no collision so far is about 66%.",
        ),
        odds(
          4,
          ko
            ? "넷이면 41% 입니다. 칸이 절반이나 비었는데 부딪히는 쪽이 더 흔합니다."
            : "With four keys it is 41%. Half of the cells are free, yet a collision is more likely.",
        ),
        f(
          "odds",
          drawn(5),
          {
            key: DRAWN[4],
            slot: sumOf(DRAWN[4]) % SLOTS,
            seen: 1,
            result: "hit",
            odds: noHit(5, SLOTS),
          },
          ko
            ? "다섯째 apple 은 mango 와 부딪혔습니다. 빈 칸은 아직 넷입니다."
            : "The fifth key, apple, runs into mango. Four cells are still free.",
        ),
      ],
    },
    {
      label: ko ? "몰렸을 때" : "Piled up",
      frames: [
        f(
          "pile",
          spread,
          {},
          ko
            ? "키 여섯이 서로 다른 칸에 들었습니다. 무엇을 찾든 한 번만 견줍니다."
            : "Six keys sit in six different cells. Whichever we look for, one comparison is enough.",
        ),
        f(
          "pile",
          pile,
          { slot: PILE },
          ko
            ? "계산이 나빠 여섯 모두 3번 칸을 받았다고 합시다. 사슬 하나에 다 이어집니다."
            : "Now say a bad calculation sends all six to cell 3. They all end up on one chain.",
        ),
        f(
          "pile",
          pile,
          { slot: PILE, seen: far.seen, result: "found" },
          ko
            ? "맨 뒤의 fig 를 찾으려면 여섯 번 견줘야 합니다."
            : "To find fig at the end, we need six comparisons.",
        ),
        f(
          "pile",
          spread,
          { slot: sumOf("fig") % SLOTS, seen: 1, result: "found" },
          ko
            ? "고르게 흩어졌을 때는 한 번이었습니다. 빠르기는 흩어지는 데 달렸습니다."
            : "When they were spread out, it took one. The speed depends on how well they spread.",
        ),
      ],
    },
  ];
}

export function describe(s: CollisionState): string {
  const cells = s.table
    .map((c, i) => (c.length ? `${i} ${c.map((e) => e.key).join("-")}` : null))
    .filter(Boolean);
  const odds = s.odds === null ? "" : `, no collision ${Math.round(s.odds * 100)}%`;
  return `table: ${cells.join(", ") || "empty"}${s.key ? `, key ${s.key}` : ""}${s.seen ? `, ${s.seen} compared` : ""}${s.result ? `, ${s.result}` : ""}${odds}`;
}
