// 저장소가 여럿일 때 뽑히는 판 (OS-023, CASE-752): 점수를 먼저 보고, 점수가 같으면 높은 판을 뽑는다. 깔린 것보다 낮은 판은
// 점수가 1000 에 이르러야 남는다. 점수와 후보는 저장소 넷을 만들어 apt-cache policy 로 본 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface Offer {
  version: string;
  source: string;
  score: number;
}
export type Look = "all" | "lower" | "score" | "winner";
export interface PolicyState {
  command: string;
  /** 높은 판이 위 */
  offers: readonly Offer[];
  installed: string | null;
  /** 어디까지 골랐나: 모두 보기, 낮은 판 빼기, 점수 견주기, 뽑기 */
  look: Look;
  /** 방금 바뀐 점수의 저장소 */
  changed: string | null;
  said: { text: string; ok: boolean } | null;
}

/** 이 점수부터는 깔린 것보다 낮은 판으로도 내린다 */
export const DOWNGRADE = 1000;

/** 깔린 것보다 낮은 판은 점수가 1000 에 이르러야 남는다 */
export const allowed = (offers: readonly Offer[], installed: string | null): Offer[] =>
  offers.filter(
    ({ version, score }) =>
      score >= 0 &&
      (installed === null || Number(version) >= Number(installed) || score >= DOWNGRADE),
  );

/** 남은 것 가운데 점수가 가장 높은 것들 */
export const best = (offers: readonly Offer[]): Offer[] => {
  const top = Math.max(...offers.map(({ score }) => score));
  return offers.filter(({ score }) => score === top);
};

export const candidate = (offers: readonly Offer[], installed: string | null): Offer =>
  best(allowed(offers, installed)).reduce((a, b) =>
    Number(b.version) > Number(a.version) ? b : a,
  );

/** 이 단계에서 아직 남아 있는 줄 */
export const standing = ({ offers, installed, look }: PolicyState): readonly Offer[] =>
  look === "all"
    ? offers
    : look === "lower"
      ? allowed(offers, installed)
      : look === "score"
        ? best(allowed(offers, installed))
        : [candidate(offers, installed)];

export const describe = (s: PolicyState): string =>
  [
    s.command,
    ...s.offers.map(({ version, source, score }) => `${version} ${source} ${score}`),
    `installed ${s.installed ?? "none"}`,
    `${s.look}: ${standing(s)
      .map(({ version }) => version)
      .join(" ")}`,
    ...(s.changed ? [`changed ${s.changed}`] : []),
    ...(s.said ? [s.said.text] : []),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<PolicyState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const at = (
    part: Pick<PolicyState, "offers"> & Partial<PolicyState> & { bad?: boolean },
    ko: string,
    en: string,
  ): Frame<PolicyState> => {
    const { bad = false, ...rest } = part;
    const state: PolicyState = {
      command: "apt policy shop",
      installed: null,
      look: "all",
      changed: null,
      said: null,
      ...rest,
    };
    const won = candidate(state.offers, state.installed).version;
    return {
      state:
        state.look === "winner"
          ? { ...state, said: { text: say(`후보 ${won}`, `candidate ${won}`), ok: !bad } }
          : state,
      caption: say(ko, en),
    };
  };
  const MAIN: Offer = { version: "1.0", source: "stable", score: 500 };
  const UPDATES: Offer = { version: "1.5", source: "stable-updates", score: 500 };
  const BACK: Offer = { version: "3.0", source: "stable-backports", score: 100 };
  const NEXT: Offer = { ...BACK, version: "3.1" };
  const THREE = [BACK, UPDATES, MAIN];
  const OTHER: Offer = { version: "99.0", source: say("남의 저장소", "other"), score: 500 };
  const EDITOR: Offer = { ...OTHER, version: "7.0", score: 100 };
  return [
    {
      label: say("점수를 먼저 본다", "Score comes first"),
      frames: [
        at(
          { offers: THREE },
          "shop 이 세 저장소에 있습니다. 판만 보면 백포트의 3.0 이 가장 높습니다.",
          "shop is in three repositories. By version alone, 3.0 from backports is the highest.",
        ),
        at(
          { offers: THREE, look: "score" },
          "apt 는 판보다 점수를 먼저 봅니다. 가장 높은 500 을 받은 두 줄만 남습니다.",
          "apt looks at the score before the version. Only the two lines with 500, the top, remain.",
        ),
        at(
          { offers: THREE, look: "winner" },
          "점수가 같으면 판이 높은 쪽입니다. 1.5 가 후보가 되고, 깔면 이것이 깔립니다.",
          "With equal scores the higher version wins. 1.5 is the candidate, the one to be installed.",
        ),
        at(
          {
            command: "apt install -t stable-backports shop",
            offers: [{ ...BACK, score: 990 }, UPDATES, MAIN],
            look: "winner",
            changed: BACK.source,
          },
          "-t 로 저장소를 대면 이번만 그곳의 점수가 990 이 됩니다. 3.0 이 뽑힙니다.",
          "Name a repository with -t, and for this once its score becomes 990. So 3.0 is picked.",
        ),
      ],
    },
    {
      label: say("깔린 것보다 낮으면", "Lower than what is installed"),
      frames: [
        at(
          { offers: THREE, installed: "3.0" },
          "백포트의 3.0 을 깔아 둔 컴퓨터입니다. 점수만 보면 1.5 가 앞섭니다.",
          "This machine has 3.0 from backports installed. By score alone, 1.5 would be ahead.",
        ),
        at(
          { offers: THREE, installed: "3.0", look: "lower" },
          "하지만 깔린 것보다 낮은 판은 먼저 뺍니다. 저절로 내려가지는 않습니다.",
          "But versions lower than the installed one are taken out first. apt does not go down by itself.",
        ),
        at(
          { offers: [NEXT, ...THREE], installed: "3.0", look: "winner", changed: NEXT.source },
          "백포트에 3.1 이 나왔습니다. 남은 둘의 점수가 같으니 3.1 이 후보입니다.",
          "Backports now has 3.1. The two that remain have equal scores, so 3.1 is the candidate.",
        ),
        at(
          {
            offers: [NEXT, BACK, UPDATES, { ...MAIN, score: 1001 }],
            installed: "3.0",
            look: "winner",
            changed: MAIN.source,
          },
          "꼭 내려야 하면 그 판의 점수를 1000 이상으로 적어 둡니다. 이제 1.0 이 뽑힙니다.",
          "If you must go down, give that version a score of 1000 or more. Now 1.0 is picked.",
        ),
      ],
    },
    {
      label: say("남의 저장소를 더하면", "Adding someone else's repository"),
      frames: [
        at(
          { offers: [UPDATES, MAIN], installed: "1.5" },
          "우분투의 shop 1.5 를 쓰고 있습니다. 편집기를 깔려고 남의 저장소를 더하려 합니다.",
          "We use shop 1.5 from Ubuntu, and are about to add a repository to get an editor.",
        ),
        at(
          {
            offers: [OTHER, UPDATES, MAIN],
            installed: "1.5",
            look: "winner",
            changed: OTHER.source,
            bad: true,
          },
          "그곳에도 shop 이 있었습니다. 점수가 같으니 판이 높은 99.0 이 후보가 됩니다.",
          "It has a shop too. With equal scores the higher 99.0 becomes the candidate.",
        ),
        at(
          {
            offers: [{ ...OTHER, score: 100 }, UPDATES, MAIN],
            installed: "1.5",
            look: "winner",
            changed: OTHER.source,
          },
          "그 저장소의 점수를 100 으로 낮춰 둡니다. 다시 우분투의 1.5 가 후보입니다.",
          "Lower the score of that repository to 100. Ubuntu's 1.5 is the candidate again.",
        ),
        at(
          { command: "apt policy editor", offers: [EDITOR], look: "winner" },
          "편집기는 그 저장소에만 있습니다. 견줄 것이 없으니 100 이어도 뽑힙니다.",
          "The editor is only in that repository. With nothing to compare, 100 is enough.",
        ),
      ],
    },
  ];
}
