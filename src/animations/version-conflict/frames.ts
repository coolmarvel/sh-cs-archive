// 판이 부딪칠 때 (OS-023, CASE-751): 한 이름은 한 판만 깔린다. 모든 이름표에 맞는 판이 없으면 답이 없고, apt 는 이름마다 후보 판 하나만 본다.
// 라이브러리가 이름에 번호를 넣는 까닭도 여기 있다. 거절된 까닭과 풀리는 방법은 작은 저장소로 해 본 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 저장소에 있는 것 하나 */
export interface Pack {
  name: string;
  version: string;
}
/** 이름표의 한 줄: libcoin (<< 2). 견줄 것이 없으면 이름만 본다 */
export interface Rule {
  name: string;
  op?: "<<" | ">=";
  than?: string;
}
export interface Need {
  who: string;
  rule: Rule;
}
export interface ClashState {
  command: string;
  packs: readonly Pack[];
  needs: readonly Need[];
  /** 방금 읽은 이름표 */
  reading: string | null;
  /** 후보로 정해진 판. 아직 말하지 않았으면 null */
  candidate: string | null;
  /** 답을 구했나 */
  solved: boolean;
  said: { text: string; ok: boolean } | null;
}

const below = (a: string, b: string): boolean => Number(a) < Number(b);

export const fits = ({ name, op, than }: Rule, pack: Pack): boolean =>
  name === pack.name &&
  (!op || !than || (op === "<<" ? below(pack.version, than) : !below(pack.version, than)));

/** 이 이름을 말한 이름표 가운데 맞지 않는 것. 이름을 말하지 않은 것은 상관이 없다 */
export const against = (needs: readonly Need[], pack: Pack): Need[] =>
  needs.filter(({ rule }) => rule.name === pack.name && !fits(rule, pack));

/** 이름마다 한 판만 고른다. 모두에게 맞는 판이 없는 이름이 하나라도 있으면 null */
export const solve = (
  packs: readonly Pack[],
  needs: readonly Need[],
  candidate: string | null,
): Pack[] | null => {
  const chosen = [...new Set(packs.map(({ name }) => name))].map((name) =>
    packs.find(
      (pack) =>
        pack.name === name &&
        (candidate === null || pack.version === candidate) &&
        against(needs, pack).length === 0,
    ),
  );
  return chosen.every((pack) => pack !== undefined) ? chosen : null;
};

export const ruleText = ({ name, op, than }: Rule): string =>
  op ? `${name} (${op} ${than})` : name;

export const describe = (s: ClashState): string => {
  const answer = solve(s.packs, s.needs, s.candidate);
  return [
    s.command,
    s.packs.map(({ name, version }) => `${name} ${version}`).join(", "),
    ...s.needs.map(({ who, rule }) => `${who} needs ${ruleText(rule)}`),
    ...(s.reading ? [`reading ${s.reading}`] : []),
    ...(s.candidate ? [`candidate ${s.candidate}`] : []),
    ...(s.solved
      ? [
          answer
            ? `installs ${answer.map((p) => `${p.name} ${p.version}`).join(", ")}`
            : "no answer",
        ]
      : []),
    ...(s.said ? [s.said.text] : []),
  ].join(" | ");
};

const TWO: readonly Pack[] = [
  { name: "libcoin", version: "1.0" },
  { name: "libcoin", version: "2.0" },
];
const SPLIT: readonly Pack[] = [
  { name: "libcoin1", version: "1.0" },
  { name: "libcoin2", version: "2.0" },
];
const OLD: Need = { who: "shop 1.0", rule: { name: "libcoin", op: "<<", than: "2" } };
const NEW: Need = { who: "shop 1.1", rule: { name: "libcoin", op: ">=", than: "2" } };
const BANK: Need = { who: "bank 1.0", rule: { name: "libcoin", op: ">=", than: "2" } };

export function scenarios(locale: Locale): Scenario<ClashState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const at = (part: Partial<ClashState>, ko: string, en: string): Frame<ClashState> => ({
    state: {
      command: "apt install shop bank",
      packs: TWO,
      needs: [],
      reading: null,
      candidate: null,
      solved: false,
      said: null,
      ...part,
    },
    caption: say(ko, en),
  });
  const NO = { text: "Unable to satisfy dependencies", ok: false };
  const ALONE = "apt install shop";
  return [
    {
      label: say("맞는 판이 없을 때", "When no version fits"),
      frames: [
        at(
          {},
          "저장소에 libcoin 이 두 판 있습니다. 하지만 한 컴퓨터에는 한 판만 깔립니다.",
          "The repository has two versions of libcoin. But only one of them can be installed.",
        ),
        at(
          { needs: [OLD], reading: OLD.who },
          "shop 의 이름표에 (<< 2) 라고 적혀 있습니다. 2 보다 낮은 1.0 만 맞습니다.",
          "The label of shop says (<< 2). Only 1.0 fits, being lower than 2.",
        ),
        at(
          { needs: [OLD, BANK], reading: BANK.who },
          "bank 의 이름표에는 (>= 2) 라고 적혀 있습니다. 2 이상인 2.0 만 맞습니다.",
          "The label of bank says (>= 2). Only 2.0 fits.",
        ),
        at(
          { needs: [OLD, BANK], solved: true, said: NO },
          "어느 판을 골라도 하나가 어긋납니다. 그래서 답이 없다고 합니다.",
          "Whichever version is chosen, one of them does not fit. So there is no answer.",
        ),
        at(
          {
            needs: [NEW, BANK],
            solved: true,
            said: { text: say("둘 다 깔린다", "both can be installed"), ok: true },
          },
          "2.0 에 맞춘 새 shop 이 나오면 풀립니다. 이제 둘 다 2.0 이면 됩니다.",
          "A new shop made for 2.0 settles it. Now 2.0 suits both.",
        ),
      ],
    },
    {
      label: say("맞는 판이 있는데도", "Even though one fits"),
      frames: [
        at(
          { command: ALONE, needs: [OLD], reading: OLD.who },
          "이번에는 shop 하나입니다. 맞는 1.0 이 저장소에 있으니 될 것 같습니다.",
          "This time only shop. A fitting 1.0 is in the repository, so it ought to work.",
        ),
        at(
          { command: ALONE, needs: [OLD], candidate: "2.0" },
          "그런데 apt 는 이름마다 후보 판 하나만 봅니다. 대개 가장 높은 판입니다.",
          "But apt considers just one candidate version per name, usually the highest.",
        ),
        at(
          { command: ALONE, needs: [OLD], candidate: "2.0", solved: true, said: NO },
          "후보인 2.0 은 맞지 않습니다. 맞는 판이 있는데도 답이 없다고 합니다.",
          "The candidate 2.0 does not fit. A fitting version exists, yet apt finds no answer.",
        ),
        at(
          {
            command: "apt install shop libcoin=1.0",
            needs: [OLD],
            candidate: "1.0",
            solved: true,
            said: { text: say("1.0 으로 깔린다", "installed with 1.0"), ok: true },
          },
          "판을 함께 적으면 그 판이 후보가 됩니다. 이제 깔립니다.",
          "Name the version as well, and it becomes the candidate. Now it installs.",
        ),
      ],
    },
    {
      label: say("이름을 나누면", "Splitting the name"),
      frames: [
        at(
          { packs: SPLIT },
          "라이브러리는 이름에 번호를 넣습니다. 그러면 옛것과 새것이 다른 패키지입니다.",
          "Libraries put a number in their name. That makes old and new two different packages.",
        ),
        at(
          {
            packs: SPLIT,
            needs: [{ who: "shop 1.0", rule: { name: "libcoin1" } }],
            reading: "shop 1.0",
          },
          "옛것에 맞춘 shop 은 libcoin1 을 찾습니다.",
          "shop was made for the old one and asks for libcoin1.",
        ),
        at(
          {
            packs: SPLIT,
            needs: [
              { who: "shop 1.0", rule: { name: "libcoin1" } },
              { who: "bank 1.0", rule: { name: "libcoin2" } },
            ],
            reading: "bank 1.0",
          },
          "새것에 맞춘 bank 는 libcoin2 를 찾습니다. 서로의 이름은 보지 않습니다.",
          "bank was made for the new one and asks for libcoin2. Neither cares about the other name.",
        ),
        at(
          {
            packs: SPLIT,
            needs: [
              { who: "shop 1.0", rule: { name: "libcoin1" } },
              { who: "bank 1.0", rule: { name: "libcoin2" } },
            ],
            solved: true,
            said: { text: say("나란히 깔린다", "side by side"), ok: true },
          },
          "이름마다 한 판이라는 규칙을 지키면서 둘 다 깔립니다.",
          "One version per name still holds, and yet both are installed.",
        ),
      ],
    },
  ];
}
