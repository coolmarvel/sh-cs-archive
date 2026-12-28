// 일부러 만든 충돌 (DSA-006). 해시가 같은 낱말만 골라 보내면 한 칸에 몰린다. 비밀 수를 섞으면 고를 수 없다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  emptyTable,
  entryOf,
  sumOf,
  tableOf,
  type Entry,
  type Table,
} from "../hash-table-slots/hash";
import { secretHash } from "./secret";

export const SLOTS = 8;
export const WORDS = ["steal", "least", "slate", "tales", "stale"] as const;
export const SECRETS = [41, 43] as const;
export const MANY = 10_000;
/** 해시가 모두 같은 키 n 개를 넣으며 견주는 수. 넣을 때마다 앞의 키를 모두 본다 */
export const pileCost = (n: number) => (n * (n - 1)) / 2;

export interface FloodState {
  table: Table;
  waiting: readonly Entry[];
  /** 계산을 보일 낱말 */
  key: string | null;
  secret: number | null;
  /** 지금까지 견준 횟수 */
  compared: number;
  /** 많이 보냈을 때를 말하는 단계 */
  many: boolean;
}

export const hashOf = (key: string, secret: number | null) =>
  secret === null ? sumOf(key) : secretHash(key, secret);
/** 넣으며 견준 횟수. 칸마다 앞서 든 키를 모두 본다 */
export const comparedIn = (table: Table) =>
  table.reduce((sum, chain) => sum + pileCost(chain.length), 0);

export function scenarios(locale: Locale): Scenario<FloodState>[] {
  const ko = locale === "ko";
  const at = (n: number, secret: number | null, s: Partial<FloodState>, caption: string) => {
    const all = WORDS.map((w) => entryOf(w, hashOf(w, secret)));
    const table = n === 0 ? emptyTable(SLOTS) : tableOf(all.slice(0, n), SLOTS);
    const frame: Frame<FloodState> = {
      state: {
        table,
        waiting: all.slice(n),
        key: n === 0 ? null : WORDS[n - 1],
        secret,
        compared: comparedIn(table),
        many: false,
        ...s,
      },
      caption,
    };
    return frame;
  };
  return [
    {
      label: ko ? "몰아넣기" : "Piling up",
      frames: [
        at(
          0,
          null,
          {},
          ko
            ? "아무나 보낸 낱말을 키로 씁니다. 계산법을 아는 사람이 낱말을 골라 보냅니다."
            : "The keys are words that anyone may send. Someone who knows the calculation picks them.",
        ),
        at(
          2,
          null,
          {},
          ko
            ? "steal 과 least 는 글자의 차례만 달라 해시가 57 로 같습니다. 1번 칸에 이어집니다."
            : "steal and least have the same letters in another order. Both hashes are 57, so both go to cell 1.",
        ),
        at(
          5,
          null,
          {},
          ko
            ? "넣을 때마다 같은 키가 있는지 사슬을 다 봅니다. 다섯을 넣는 데 열 번 견줬습니다."
            : "Each time, the whole chain is checked for the same key. Five words cost ten comparisons.",
        ),
        at(
          5,
          null,
          { many: true, key: null },
          ko
            ? "두 배를 보내면 일은 네 배쯤 됩니다. 만 개면 약 5천만 번입니다."
            : "Twice as many words mean about four times the work. For 10,000 it is about 50 million.",
        ),
      ],
    },
    {
      label: ko ? "비밀 수 섞기" : "A secret number",
      frames: [
        at(
          0,
          SECRETS[0],
          {},
          ko
            ? "표를 만들 때 아무도 모르는 수를 하나 고릅니다. 이번에는 41 입니다."
            : "When the table is made, it picks a number nobody else knows. This time it is 41.",
        ),
        at(
          5,
          SECRETS[0],
          { key: WORDS[0] },
          ko
            ? "그 수를 곱해 가며 해시를 구합니다. 같은 다섯 낱말이 다섯 칸으로 흩어졌습니다."
            : "The hash is made by multiplying with it. The same five words land in five cells.",
        ),
        at(
          5,
          SECRETS[1],
          { key: WORDS[0] },
          ko
            ? "프로그램을 다시 켜면 비밀 수도 바뀝니다. 이번에는 43 이고, 칸도 모두 달라졌습니다."
            : "When the program starts again, the secret changes too. It is 43 now, and every word has moved.",
        ),
        at(
          5,
          SECRETS[1],
          { key: null },
          ko
            ? "둘쯤 겹치는 일은 여전히 있습니다. 하지만 누구도 미리 골라 몰아넣지는 못합니다."
            : "Two keys may still meet by chance. But nobody can choose words in advance to pile up.",
        ),
      ],
    },
  ];
}

export function describe(s: FloodState): string {
  const cells = s.table
    .map((c, i) => (c.length ? `${i} ${c.map((e) => e.key).join("-")}` : null))
    .filter(Boolean);
  const secret = s.secret === null ? "" : `, secret ${s.secret}`;
  return `table: ${cells.join(", ") || "empty"}${secret}${s.key ? `, ${s.key} hashes to ${hashOf(s.key, s.secret)}` : ""}, ${s.compared} compared${s.many ? `, ${MANY} keys would cost ${pileCost(MANY)}` : ""}`;
}
