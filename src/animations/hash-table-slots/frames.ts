// 해시 테이블 (DSA-006). 키의 글자를 번호로 바꿔 더하고, 칸 수로 나눈 나머지 칸으로 바로 간다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { emptyTable, entryOf, find, put, sumOf, tableOf, type Table } from "./hash";

export const SLOTS = 8;
/** 과일마다 남은 개수 */
export const COUNTS: Readonly<Record<string, number>> = { fig: 3, kiwi: 5, pear: 2 };
export const KEYS = ["fig", "kiwi", "pear"] as const;

export interface SlotsState {
  table: Table;
  /** 지금 계산하는 키 */
  key: string | null;
  /** 0 은 키만, 1 은 글자를 더함, 2 는 나머지까지 */
  step: 0 | 1 | 2;
  /** 들여다본 칸 */
  look: number | null;
  result: "put" | "found" | "none" | null;
}

export function scenarios(locale: Locale): Scenario<SlotsState>[] {
  const ko = locale === "ko";
  const f = (table: Table, s: Partial<SlotsState>, caption: string): Frame<SlotsState> => ({
    state: { table, key: null, step: 0, look: null, result: null, ...s },
    caption,
  });
  const empty = emptyTable(SLOTS);
  const one = put(empty, entryOf("fig"));
  const two = put(one, entryOf("kiwi"));
  const all = tableOf(
    KEYS.map((k) => entryOf(k)),
    SLOTS,
  );
  const slot = (key: string) => sumOf(key) % SLOTS;
  const lime = find(all, "lime");
  return [
    {
      label: ko ? "넣기" : "Putting in",
      frames: [
        f(
          empty,
          {},
          ko
            ? "칸이 여덟인 빈 표입니다. 과일마다 남은 개수를 적어 두려 합니다."
            : "An empty table of eight cells. We want to note how many of each fruit are left.",
        ),
        f(
          empty,
          { key: "fig", step: 1 },
          ko
            ? "fig 의 글자를 번호로 바꿉니다. a 는 1, b 는 2 입니다. 더하면 22 입니다."
            : "The letters of fig become numbers, with a as 1 and b as 2. They add up to 22.",
        ),
        f(
          one,
          { key: "fig", step: 2, look: slot("fig"), result: "put" },
          ko
            ? "칸 수인 8 로 나눈 나머지는 6 입니다. 6번 칸에 넣습니다."
            : "Divided by 8, the number of cells, it leaves 6. So fig goes into cell 6.",
        ),
        f(
          two,
          { key: "kiwi", step: 2, look: slot("kiwi"), result: "put" },
          ko
            ? "kiwi 는 52 이고 나머지는 4 입니다. 4번 칸에 바로 넣습니다."
            : "kiwi adds up to 52, which leaves 4. It goes straight into cell 4.",
        ),
        f(
          all,
          { key: "pear", step: 2, look: slot("pear"), result: "put" },
          ko
            ? "pear 는 40 이고 나머지는 0 입니다. 매번 계산 한 번이면 자리가 나옵니다."
            : "pear adds up to 40, which leaves 0. One calculation gives the place each time.",
        ),
      ],
    },
    {
      label: ko ? "찾기" : "Finding",
      frames: [
        f(
          all,
          { key: "kiwi", step: 0 },
          ko
            ? "kiwi 가 몇 개 남았는지 묻습니다."
            : "How many kiwis are left? That is the question now.",
        ),
        f(
          all,
          { key: "kiwi", step: 2 },
          ko
            ? "넣을 때와 똑같이 계산합니다. 이번에도 52 이고 나머지는 4 입니다."
            : "The same calculation as when putting in. Again it is 52, and it leaves 4.",
        ),
        f(
          all,
          { key: "kiwi", step: 2, look: slot("kiwi"), result: "found" },
          ko
            ? "4번 칸을 봅니다. 적힌 키가 kiwi 이니 답은 5 입니다."
            : "We look in cell 4. The key written there is kiwi, so the answer is 5.",
        ),
        f(
          all,
          { key: null, look: slot("kiwi"), result: "found" },
          ko
            ? "다른 일곱 칸은 보지 않았습니다. 처음부터 훑지 않아도 됩니다."
            : "The other seven cells were never looked at. There is no need to go through them all.",
        ),
      ],
    },
    {
      label: ko ? "없는 키" : "A missing key",
      frames: [
        f(
          all,
          { key: "lime", step: 0 },
          ko
            ? "이번에는 넣은 적이 없는 lime 을 묻습니다."
            : "This time we ask for lime, which was never put in.",
        ),
        f(
          all,
          { key: "lime", step: 2 },
          ko
            ? "글자를 더하면 39 이고, 8 로 나눈 나머지는 7 입니다."
            : "Its letters add up to 39, and dividing by 8 leaves 7.",
        ),
        f(
          all,
          { key: "lime", step: 2, look: lime.slot, result: "none" },
          ko
            ? "7번 칸은 비어 있습니다. 넣었다면 꼭 이 칸에 있어야 합니다."
            : "Cell 7 is empty. If lime had been put in, this is where it would have to be.",
        ),
        f(
          all,
          { key: null, look: lime.slot, result: "none" },
          ko
            ? "그래서 없다고 바로 답합니다. 다른 칸을 더 뒤질 까닭이 없습니다."
            : "So the answer comes at once: it is not here. No other cell needs a look.",
        ),
      ],
    },
  ];
}

export function describe(s: SlotsState): string {
  const cells = s.table.map((c, i) => (c[0] ? `${i} ${c[0].key}` : null)).filter(Boolean);
  const calc = s.key ? `, ${s.key} adds up to ${sumOf(s.key)}` : "";
  const look = s.look === null ? "" : `, looking at cell ${s.look}`;
  return `table of ${s.table.length}: ${cells.join(", ") || "empty"}${calc}${look}${s.result ? `, ${s.result}` : ""}`;
}
