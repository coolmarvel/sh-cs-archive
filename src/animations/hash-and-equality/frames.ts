// 해시와 같음 (DSA-006). 적어 둔 해시를 먼저 견주고, 같을 때만 글자를 견준다. 든 채로 키를 고치면 어떻게 되는지도 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { entryOf, slotOf, sumOf, type Entry } from "../hash-table-slots/hash";

export const SLOTS = 8;
export const MIXED = ["fig", "date", "plum"] as const;
export const TWINS = ["lemon", "melon"] as const;

/** number 는 해시가 달라 지나감, sum 은 해시까지 같음, letters 는 해시는 같고 글자가 다름, same 은 둘 다 같음 */
export type Verdict = "number" | "sum" | "letters" | "same";

/** 찾는 키와 사슬의 키 하나를 견준 결과 */
export const compare = (want: string, e: Entry): Exclude<Verdict, "sum"> =>
  sumOf(want) !== e.hash ? "number" : e.key === want ? "same" : "letters";

export interface EqualityState {
  /** 보이는 칸과 그 칸의 사슬 */
  rows: readonly { slot: number; chain: readonly Entry[] }[];
  want: string | null;
  /** 들여다보는 칸 */
  look: number | null;
  /** 견준 키마다의 결과. 앞에서부터 */
  seen: readonly Verdict[];
  answer: "found" | "none" | null;
  /** 표에 든 채로 고친 키 */
  edited: boolean;
}

export function scenarios(locale: Locale): Scenario<EqualityState>[] {
  const ko = locale === "ko";
  const f = (
    rows: EqualityState["rows"],
    s: Partial<EqualityState>,
    caption: string,
  ): Frame<EqualityState> => ({
    state: { rows, want: null, look: null, seen: [], answer: null, edited: false, ...s },
    caption,
  });
  const chain = (keys: readonly string[]) => {
    const list = keys.map((k) => entryOf(k));
    return [{ slot: slotOf(list[0].hash, SLOTS), chain: list }];
  };
  const mixed = chain(MIXED);
  const twins = chain(TWINS);
  const seen = (rows: EqualityState["rows"], want: string, n: number): Verdict[] =>
    rows[0].chain.slice(0, n).map((e) => compare(want, e));
  const fig = entryOf("fig");
  const two = (e: Entry): EqualityState["rows"] => [
    { slot: slotOf(sumOf("figs"), SLOTS), chain: [] },
    { slot: slotOf(fig.hash, SLOTS), chain: [e] },
  ];
  const before = two(fig);
  const after = two({ ...fig, key: "figs" });
  return [
    {
      label: ko ? "해시부터" : "The hash first",
      frames: [
        f(
          mixed,
          { want: "plum", look: 6 },
          ko
            ? "6번 칸에서 plum 을 찾습니다. 키마다 더한 수, 곧 해시를 함께 적어 두었습니다."
            : "We look for plum in cell 6. Next to each key we also noted its sum, the hash.",
        ),
        f(
          mixed,
          { want: "plum", look: 6, seen: seen(mixed, "plum", 1) },
          ko
            ? "plum 의 해시는 62, fig 의 해시는 22 입니다. 다르니 글자는 볼 것도 없습니다."
            : "The hash of plum is 62 and that of fig is 22. They differ, so no letters are read.",
        ),
        f(
          mixed,
          { want: "plum", look: 6, seen: seen(mixed, "plum", 2) },
          ko
            ? "date 는 30 입니다. 역시 수 하나만 견주고 지나갑니다."
            : "date has 30. Again, comparing one number is enough to move on.",
        ),
        f(
          mixed,
          { want: "plum", look: 6, seen: seen(mixed, "plum", 3), answer: "found" },
          ko
            ? "마지막은 62 로 같습니다. 그때서야 글자를 견주어 plum 임을 확인합니다."
            : "The last one has 62 as well. Only now are the letters compared, and it is plum.",
        ),
      ],
    },
    {
      label: ko ? "해시가 같은 두 키" : "Two keys, one hash",
      frames: [
        f(
          twins,
          { want: "melon", look: 3 },
          ko
            ? "3번 칸에 lemon 과 melon 이 있습니다. 글자의 차례만 달라 해시는 둘 다 59 입니다."
            : "lemon and melon share cell 3. The same letters in a different order give the same hash, 59.",
        ),
        f(
          twins,
          { want: "melon", look: 3, seen: ["sum"] },
          ko
            ? "melon 을 찾습니다. 첫 키의 해시가 59 로 같습니다. 그렇다고 찾은 것은 아닙니다."
            : "We look for melon. The first key has the same hash, 59. That does not settle it.",
        ),
        f(
          twins,
          { want: "melon", look: 3, seen: seen(twins, "melon", 1) },
          ko
            ? "글자를 견주니 첫 글자부터 다릅니다. 다른 키입니다."
            : "Comparing the letters, the first one already differs. It is another key.",
        ),
        f(
          twins,
          { want: "melon", look: 3, seen: seen(twins, "melon", 2), answer: "found" },
          ko
            ? "둘째 키는 해시도 글자도 같습니다. 둘 다 같아야 같은 키입니다."
            : "The second key has the same hash and the same letters. It takes both to be the same key.",
        ),
      ],
    },
    {
      label: ko ? "든 채로 고치면" : "Edited in place",
      frames: [
        f(
          before,
          {},
          ko
            ? "6번 칸에 fig 가 들어 있습니다. 적어 둔 해시는 22 입니다."
            : "fig sits in cell 6, with its hash of 22 noted next to it.",
        ),
        f(
          after,
          { edited: true },
          ko
            ? "누군가 꺼내지 않고 이름만 figs 로 고쳤습니다. 자리도 적어 둔 해시도 그대로입니다."
            : "Someone changes the name to figs without taking it out. The place and the hash stay.",
        ),
        f(
          after,
          { edited: true, want: "figs", look: 1, answer: "none" },
          ko
            ? "figs 를 찾습니다. 해시는 41, 칸은 1번입니다. 비어 있어 없다고 합니다."
            : "We look for figs. Its hash is 41, which means cell 1. That is empty, so: not here.",
        ),
        f(
          after,
          {
            edited: true,
            want: "fig",
            look: 6,
            seen: [compare("fig", after[1].chain[0])],
            answer: "none",
          },
          ko
            ? "fig 를 찾습니다. 6번 칸에서 해시는 맞지만 글자가 다릅니다. 또 없다고 합니다."
            : "We look for fig. In cell 6 the hash fits, but the letters do not. Again: not here.",
        ),
        f(
          after,
          { edited: true, look: null, answer: "none" },
          ko
            ? "표에 들어 있는데 어느 이름으로도 찾지 못합니다. 고치기 전에 먼저 뺐어야 합니다."
            : "It is in the table, yet no name finds it. It should have been taken out before the change.",
        ),
      ],
    },
  ];
}

export function describe(s: EqualityState): string {
  const rows = s.rows
    .map((r) => `${r.slot} ${r.chain.map((e) => `${e.key} ${e.hash}`).join("-") || "empty"}`)
    .join(", ");
  const want = s.want ? `, looking for ${s.want} ${sumOf(s.want)}` : "";
  return `cells: ${rows}${want}${s.seen.length ? `, ${s.seen.join(" ")}` : ""}${s.answer ? `, ${s.answer}` : ""}`;
}
