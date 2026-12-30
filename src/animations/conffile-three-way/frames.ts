// 고친 설정 파일과 새 판 (OS-023, CASE-754): dpkg 는 셋을 견준다. 지난번에 받은 것, 지금 내 것, 새 판에 든 것.
// 둘이 모두 달라졌을 때만 묻는다. 네 경우와 남는 파일은 우분투 26.04 의 dpkg 1.23 에서 해 본 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface Conf {
  /** 지난번 판이 놓은 것. dpkg 가 지문으로 기억한다 */
  old: string;
  /** 지금 디스크에 있는 것 */
  mine: string;
  /** 새 판에 든 것 */
  next: string;
}
export type Outcome = "keep" | "replace" | "ask";

/** 새 판이 그대로면 내 것을 두고, 나만 그대로면 새것으로 바꾸고, 둘 다 달라졌으면 묻는다 */
export const decide = ({ old, mine, next }: Conf): Outcome =>
  next === old || mine === next ? "keep" : mine === old ? "replace" : "ask";

export interface Saved {
  name: "shop.conf" | "shop.conf.dpkg-dist" | "shop.conf.dpkg-old";
  text: string;
  from: "mine" | "next";
}
/** 답에 따라 디스크에 남는 파일 */
export function settle(conf: Conf, answer: "N" | "Y" | null): Saved[] {
  const what = decide(conf);
  const mine = { text: conf.mine, from: "mine" as const };
  const next = { text: conf.next, from: "next" as const };
  if (what === "keep") return [{ name: "shop.conf", ...mine }];
  if (what === "replace") return [{ name: "shop.conf", ...next }];
  return answer === "Y"
    ? [
        { name: "shop.conf", ...next },
        { name: "shop.conf.dpkg-old", ...mine },
      ]
    : [
        { name: "shop.conf", ...mine },
        { name: "shop.conf.dpkg-dist", ...next },
      ];
}

export interface ConfState extends Conf {
  /** 새 판이 아직 오지 않았으면 가린다 */
  arrived: boolean;
  /** 견준 데까지: 0 아직, 1 내 것, 2 새 판도 */
  compared: 0 | 1 | 2;
  answer: "N" | "Y" | null;
  /** 디스크에 남은 것. 아직 정하지 않았으면 빈 배열 */
  saved: readonly Saved[];
}

export const describe = (s: ConfState): string => {
  const sign = (a: string, b: string) => (a === b ? "=" : "!=");
  return [
    `old ${s.old}, mine ${s.mine}, new ${s.arrived ? s.next : "?"}`,
    ...(s.compared > 0 ? [`mine ${sign(s.mine, s.old)} old`] : []),
    ...(s.compared > 1 ? [`new ${sign(s.next, s.old)} old: ${decide(s)}`] : []),
    ...(s.answer ? [`answer ${s.answer}`] : []),
    ...s.saved.map(({ name, text }) => `${name} ${text}`),
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<ConfState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const story =
    (conf: Conf) =>
    (
      part: Partial<Omit<ConfState, keyof Conf>> & Partial<Conf>,
      ko: string,
      en: string,
    ): Frame<ConfState> => ({
      state: { ...conf, arrived: true, compared: 0, answer: null, saved: [], ...part },
      caption: say(ko, en),
    });
  const plain: Conf = { old: "port=80", mine: "port=80", next: "port=8080" };
  const edited: Conf = { old: "port=80", mine: "port=9999", next: "port=80" };
  const both: Conf = { ...edited, next: "port=8080" };
  const a = story(plain);
  const b = story(edited);
  const c = story(both);
  return [
    {
      label: say("한쪽만 바뀌면", "Only one side changed"),
      frames: [
        a(
          { arrived: false },
          "설정 파일을 깔면 dpkg 는 그때의 지문을 적어 둡니다. 지금은 내 것도 똑같습니다.",
          "When a settings file is installed, dpkg notes its fingerprint. Mine is still the same.",
        ),
        a(
          { compared: 1 },
          "새 판이 왔습니다. 먼저 내 것을 견줍니다. 받은 그대로이니 나는 고치지 않았습니다.",
          "A new version arrives. First, mine: just as it was delivered, so I never edited it.",
        ),
        a(
          { compared: 2, saved: settle(plain, null) },
          "새 판의 것은 다릅니다. 저쪽만 바꾼 것이니 묻지 않고 새것으로 바꿉니다.",
          "The new one differs. Only their side changed, so it is replaced without asking.",
        ),
        b(
          { compared: 1 },
          "이번에는 내가 9999 로 고쳐 두었습니다. 받은 것과 다릅니다.",
          "This time I had changed it to 9999. It differs from what was delivered.",
        ),
        b(
          { compared: 2, saved: settle(edited, null) },
          "새 판의 것은 지난번과 같습니다. 나만 바꾼 것이니 묻지 않고 내 것을 둡니다.",
          "The new one is the same as last time. Only I changed it, so mine stays, unasked.",
        ),
      ],
    },
    {
      label: say("둘 다 바뀌면", "Both sides changed"),
      frames: [
        c({ compared: 1 }, "나는 9999 로 고쳤습니다.", "I changed mine to 9999."),
        c(
          { compared: 2 },
          "새 판도 8080 으로 바꿨습니다. 어느 쪽이 맞는지 dpkg 는 모릅니다. 그래서 묻습니다.",
          "The new version changed it to 8080. dpkg cannot know which is right, so it asks.",
        ),
        c(
          { compared: 2, answer: "N", saved: settle(both, "N") },
          "N 이면 내 것을 둡니다. 새것은 버리지 않고 .dpkg-dist 로 옆에 둡니다.",
          "N keeps mine. The new one is not thrown away but put beside it as .dpkg-dist.",
        ),
        c(
          { compared: 2, answer: "Y", saved: settle(both, "Y") },
          "Y 면 새것으로 바꿉니다. 내 것은 .dpkg-old 로 남아 옮겨 적을 수 있습니다.",
          "Y installs the new one. Mine stays as .dpkg-old, so I can copy my changes over.",
        ),
      ],
    },
  ];
}
