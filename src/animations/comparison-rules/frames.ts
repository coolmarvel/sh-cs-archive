// 견주는 규칙 (DSA-005). 앞뒤를 정하는 규칙이 돌고 돌면 어떤 차례로도 줄을 세울 수 없다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import type { Before, Card } from "../insertion-sort/cards";

export type Hand = "scissors" | "rock" | "paper";
/** 앞의 것이 뒤의 것에게 진다 */
const LOSES_TO: Record<Hand, Hand> = { scissors: "rock", rock: "paper", paper: "scissors" };
/** 지는 쪽이 앞에 서는 규칙 */
export const loserFirst: Before = (a, b) => LOSES_TO[a.id as Hand] === b.id;

/** 8비트에 담으면 나오는 수 */
export const toInt8 = (n: number) => (((n % 256) + 384) % 256) - 128;
/** 빼서 나온 부호로 앞뒤를 정하는 규칙 */
export const bySubtraction: Before = (a, b) => toInt8(a.key - b.key) < 0;
/** 같을 때도 앞이라고 답하는 규칙 */
export const notLarger: Before = (a, b) => a.key <= b.key;

export const NUMBERS = [-100, 20, 100] as const;

export interface Link {
  /** 앞뒤를 묻는 두 칸. from 이 앞에 서도 되는가 */
  from: number;
  to: number;
  side: "above" | "below";
  /** fits 규칙대로다, breaks 규칙과 어긋난다, yes 와 no 는 물음의 답 */
  verdict: "fits" | "breaks" | "yes" | "no";
  /** 판정 대신 적을 셈과 그 답. 좁은 화면에는 답만 적는다 */
  calc?: string;
  result?: string;
}

export interface RuleState {
  line: readonly Card[];
  links: readonly Link[];
  /** 방금 옮긴 카드 */
  moved: string | null;
}

/** 지는 쪽을 앞에 두는 규칙으로 본 모든 짝. 이웃은 아래, 양 끝은 위에 적는다 */
export function linksOf(line: readonly Card[], before: Before): Link[] {
  const links: Link[] = [];
  for (let i = 0; i < line.length; i++)
    for (let j = i + 1; j < line.length; j++)
      links.push({
        from: i,
        to: j,
        side: j === i + 1 ? "below" : "above",
        verdict: before(line[i], line[j]) ? "fits" : "breaks",
      });
  return links;
}

export function scenarios(locale: Locale): Scenario<RuleState>[] {
  const ko = locale === "ko";
  const f = (
    line: readonly Card[],
    links: readonly Link[],
    caption: string,
    moved: string | null = null,
  ): Frame<RuleState> => ({ state: { line, links, moved }, caption });
  const hand = (id: Hand): Card => ({
    id,
    key: 0,
    label: ko ? { scissors: "가위", rock: "바위", paper: "보" }[id] : id,
  });
  const [s, r, p] = [hand("scissors"), hand("rock"), hand("paper")];
  const near = (line: readonly Card[]) =>
    linksOf(line, loserFirst).filter((l) => l.side === "below");
  const nums: Card[] = NUMBERS.map((key, i) => ({ id: `n${i}`, key }));
  const minus = (i: number, j: number): Link => {
    const d = toInt8(nums[i].key - nums[j].key);
    return {
      from: i,
      to: j,
      side: j === i + 1 ? "below" : "above",
      verdict: d < 0 ? "fits" : "breaks",
      calc: `${nums[i].key} - ${nums[j].key} = ${d}`,
      result: `= ${d}`,
    };
  };
  const twins: Card[] = [
    { id: "t0", key: 5, label: "5A" },
    { id: "t1", key: 5, label: "5B" },
  ];
  const ask = (from: number, rule: Before): Link => ({
    from,
    to: 1 - from,
    side: from === 0 ? "above" : "below",
    verdict: rule(twins[from], twins[1 - from]) ? "yes" : "no",
  });
  const smallerOnly: Before = (a, b) => a.key < b.key;
  return [
    {
      label: ko ? "가위바위보" : "Rock, paper, scissors",
      frames: [
        f(
          [s, r],
          near([s, r]),
          ko
            ? "지는 쪽을 앞에 세우기로 합니다. 바위가 가위를 이기니 가위, 바위 차례입니다."
            : "The loser stands in front. Rock beats scissors, so it is scissors, then rock.",
        ),
        f(
          [s, r, p],
          near([s, r, p]),
          ko
            ? "보는 바위를 이기니 바위 뒤에 섭니다. 옆끼리는 모두 규칙대로입니다."
            : "Paper beats rock, so it stands behind it. All neighbors follow the rule.",
          "paper",
        ),
        f(
          [s, r, p],
          linksOf([s, r, p], loserFirst),
          ko
            ? "그런데 가위는 보를 이깁니다. 규칙대로라면 가위가 보의 뒤에 서야 합니다."
            : "But scissors beats paper. By the rule, scissors should stand behind paper.",
        ),
        f(
          [r, p, s],
          linksOf([r, p, s], loserFirst),
          ko
            ? "가위를 맨 뒤로 옮깁니다. 이번에는 맨 앞의 바위가 가위를 이깁니다."
            : "So scissors moves to the end. Now rock, at the front, beats scissors.",
          "scissors",
        ),
        f(
          [p, s, r],
          linksOf([p, s, r], loserFirst),
          ko
            ? "바위를 뒤로 옮겨도 마찬가지입니다. 어떻게 놓아도 어긋나는 짝이 생깁니다."
            : "Moving rock to the end does not help either. Every order leaves some pair that breaks the rule.",
          "rock",
        ),
      ],
    },
    {
      label: ko ? "빼서 견주기" : "By subtracting",
      frames: [
        f(
          nums,
          [],
          ko
            ? "음수도 담는 8비트 수는 -128 부터 127 까지입니다. 앞에서 뒤를 빼 음수면 맞는 차례로 봅니다."
            : "8-bit numbers that can be negative go from -128 to 127. If front minus back is negative, the order is right.",
        ),
        f(
          nums,
          [minus(0, 1), minus(1, 2)],
          ko
            ? "-100 - 20 은 -120, 20 - 100 은 -80 입니다. 둘 다 음수이니 맞는 차례입니다."
            : "-100 - 20 is -120, and 20 - 100 is -80. Both are negative, so the order is right.",
        ),
        f(
          nums,
          [minus(0, 1), minus(1, 2), minus(0, 2)],
          ko
            ? "-100 - 100 은 -200 이라 8비트를 넘칩니다. 남은 값은 양수 56 입니다."
            : "-100 - 100 is -200, which does not fit into 8 bits. What is left is 56, a positive number.",
        ),
        f(
          nums,
          linksOf(nums, bySubtraction),
          ko
            ? "그래서 100 이 -100 보다 앞이라고 합니다. 가위바위보처럼 돌고 돕니다."
            : "So 100 is said to come before -100. The rule goes around in circles, like rock, paper, scissors.",
        ),
        f(
          nums,
          linksOf(nums, smallerOnly),
          ko
            ? "빼지 않고 어느 쪽이 작은지만 물으면 세 짝이 모두 맞습니다."
            : "If we do not subtract and just ask which one is smaller, all three pairs fit.",
        ),
      ],
    },
    {
      label: ko ? "같을 때의 답" : "When equal",
      frames: [
        f(
          twins,
          [],
          ko
            ? "값이 같은 두 장입니다. 규칙은 '작거나 같으면 앞' 이라고 합시다."
            : "Two cards of the same value. Let the rule be: smaller or equal goes in front.",
        ),
        f(
          twins,
          [ask(0, notLarger)],
          ko
            ? "5A 가 5B 의 앞이냐고 물으니 그렇다고 답합니다."
            : "Does 5A go in front of 5B? The rule says yes.",
        ),
        f(
          twins,
          [ask(0, notLarger), ask(1, notLarger)],
          ko
            ? "거꾸로 5B 가 5A 의 앞이냐고 물어도 그렇다고 합니다. 둘 다 앞일 수는 없습니다."
            : "Does 5B go in front of 5A? Again it says yes. They cannot both be in front.",
        ),
        f(
          twins,
          [ask(0, smallerOnly), ask(1, smallerOnly)],
          ko
            ? "'작을 때만 앞' 으로 고치면 둘 다 아니라고 합니다. 그러면 같은 것으로 봅니다."
            : "With 'only if smaller', the answer is no both times. That is how we know they are equal.",
        ),
      ],
    },
  ];
}

export function describe(s: RuleState): string {
  const name = (c: Card) => (c.id in LOSES_TO ? c.id : (c.label ?? String(c.key)));
  const row = s.line.map(name).join(", ");
  const links = s.links.map(
    (l) => `${name(s.line[l.from])} before ${name(s.line[l.to])}: ${l.calc ?? l.verdict}`,
  );
  return [row, ...links].join("; ");
}
