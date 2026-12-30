// apt upgrade 를 했는데 안 올라가는 까닭 (OS-023, CASE-753): 세 명령은 해도 되는 일이 다르다. 새 판에 필요한 일이 하나라도
// 허락되지 않으면 남겨 둔다. 우분투는 새 판을 조금씩 풀어서, 아직 차례가 아닌 컴퓨터도 남겨 둔다. 결과는 작은 저장소로 본 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 새 판으로 올리기, 없던 것을 새로 깔기, 깔린 것을 지우기 */
export const ACTS = ["up", "add", "remove"] as const;
export type Act = (typeof ACTS)[number];
export const TOOLS = ["apt-get upgrade", "apt upgrade", "apt full-upgrade"] as const;
export type Tool = (typeof TOOLS)[number];
export const MAY: Record<Tool, readonly Act[]> = {
  "apt-get upgrade": ["up"],
  "apt upgrade": ["up", "add"],
  "apt full-upgrade": ["up", "add", "remove"],
};
/** 필요한 일이 모두 허락된 명령만 올린다 */
export const upgrades = (tool: Tool, needs: readonly Act[]): boolean =>
  needs.every((act) => MAY[tool].includes(act));

/** 자리가 풀린 비율보다 크면 남겨 둔다(apt_preferences(5)). 보안 판은 나누지 않는다 */
export const reached = (place: number, percent: number, security: boolean): boolean =>
  security || place <= percent;

interface Said {
  text: string;
  ok: boolean;
}
export interface MatrixState {
  view: "matrix";
  /** 올리려는 새 판과 거기 필요한 일 */
  target: { name: string; note: string } | null;
  needs: readonly Act[];
  /** 해 본 명령들. 마지막이 지금이다 */
  tried: readonly Tool[];
  said: Said | null;
}
export interface PhaseState {
  view: "phase";
  security: boolean;
  /** 새 판이 풀린 비율 */
  percent: number;
  /** 이 컴퓨터의 자리(0 ~ 100). 아직 말하지 않았으면 null */
  place: number | null;
  /** apt upgrade 를 돌렸나 */
  tried: boolean;
  said: Said | null;
}
export type UpgradeState = MatrixState | PhaseState;

export const describe = (s: UpgradeState): string => {
  const said = s.said ? [s.said.text] : [];
  if (s.view === "phase")
    return [
      `${s.security ? "security update" : "update"} open to ${s.percent}%`,
      ...(s.place === null ? [] : [`this machine at ${s.place}`]),
      ...(s.tried && s.place !== null
        ? [reached(s.place, s.percent, s.security) ? "upgraded" : "kept back"]
        : []),
      ...said,
    ].join(" | ");
  return [
    s.target ? `${s.target.name} needs ${s.needs.join(" ")}` : "three commands",
    ...s.tried.map((tool) => `${tool}: ${upgrades(tool, s.needs) ? "upgraded" : "kept back"}`),
    ...said,
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<UpgradeState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const matrix = (part: Partial<MatrixState>, ko: string, en: string): Frame<UpgradeState> => ({
    state: { view: "matrix", target: null, needs: [], tried: [], said: null, ...part },
    caption: say(ko, en),
  });
  const phase = (part: Partial<PhaseState>, ko: string, en: string): Frame<UpgradeState> => ({
    state: {
      view: "phase",
      security: false,
      percent: 10,
      place: 42,
      tried: false,
      said: null,
      ...part,
    },
    caption: say(ko, en),
  });
  const ADDS = {
    target: { name: "shop 1.2", note: say("extra 가 새로 필요함", "now needs extra") },
    needs: ["up", "add"] as const,
  };
  const DROPS = {
    target: { name: "shop 1.3", note: say("extra 와 함께 못 깔림", "conflicts with extra") },
    needs: ["up", "remove"] as const,
  };
  return [
    {
      label: say("새로 깔 것이 있으면", "When something new is needed"),
      frames: [
        matrix(
          {},
          "세 명령은 해도 되는 일이 다릅니다. 파란 칸이 그 명령에 허락된 일입니다.",
          "Three commands differ in what they may do. A blue cell is something the command may do.",
        ),
        matrix(
          ADDS,
          "shop 1.2 에는 전에 없던 extra 가 필요합니다. 올리기와 새로 깔기를 해야 합니다.",
          "shop 1.2 needs extra, which was not needed before. It takes upgrading and installing.",
        ),
        matrix(
          {
            ...ADDS,
            tried: ["apt-get upgrade"],
            said: { text: say("shop 을 남겨 둠", "shop kept back"), ok: false },
          },
          "apt-get upgrade 는 새로 깔지 않습니다. 그래서 shop 을 그대로 남겨 둡니다.",
          "apt-get upgrade installs nothing new. So it keeps shop back.",
        ),
        matrix(
          {
            ...ADDS,
            tried: ["apt-get upgrade", "apt upgrade"],
            said: { text: say("extra 를 깔고 shop 을 올림", "extra in, shop upgraded"), ok: true },
          },
          "apt upgrade 는 새로 까는 것까지 합니다. extra 를 깔고 shop 을 올립니다.",
          "apt upgrade may install as well. It installs extra and upgrades shop.",
        ),
      ],
    },
    {
      label: say("지워야 할 것이 있으면", "When something has to go"),
      frames: [
        matrix(
          DROPS,
          "shop 1.3 은 extra 와 함께 깔릴 수 없습니다. 올리려면 extra 를 지워야 합니다.",
          "shop 1.3 cannot be installed next to extra. To upgrade, extra has to be removed.",
        ),
        matrix(
          {
            ...DROPS,
            tried: ["apt upgrade"],
            said: { text: say("shop 을 남겨 둠", "shop kept back"), ok: false },
          },
          "apt upgrade 는 깔린 것을 지우지 않습니다. 이번에는 이것도 남겨 둡니다.",
          "apt upgrade never removes anything. This time it keeps shop back, too.",
        ),
        matrix(
          {
            ...DROPS,
            tried: ["apt upgrade", "apt full-upgrade"],
            said: { text: "REMOVING: extra", ok: true },
          },
          "apt full-upgrade 는 지우는 것까지 합니다. extra 를 지우고 shop 을 올립니다.",
          "apt full-upgrade may remove as well. It removes extra and upgrades shop.",
        ),
        matrix(
          {
            ...DROPS,
            tried: ["apt upgrade", "apt full-upgrade"],
            said: { text: say("지울 것부터 읽는다", "read what will be removed"), ok: true },
          },
          "그래서 답하기 전에 REMOVING 아래를 읽습니다. 쓰는 것이 있으면 n 을 누릅니다.",
          "So read the lines under REMOVING before you answer. If you use any of it, press n.",
        ),
      ],
    },
    {
      label: say("아직 차례가 아니면", "When it is not your turn"),
      frames: [
        phase(
          { place: null },
          "우분투는 새 판을 조금씩 풉니다. 처음에는 열 대 가운데 한 대쯤만 받습니다.",
          "Ubuntu releases an update little by little. At first about one machine in ten gets it.",
        ),
        phase(
          {},
          "컴퓨터마다 자리가 있습니다. 컴퓨터의 번호와 소스 패키지 이름, 판으로 정해집니다.",
          "Every machine has a place, worked out from its machine ID, the source package and the version.",
        ),
        phase(
          { tried: true, said: { text: say("이번에는 남겨 둠", "kept back for now"), ok: false } },
          "10% 안에 들지 못했습니다. apt 는 새 판이 있는 줄 알면서도 남겨 둡니다.",
          "It is not within the 10%. apt knows about the new version and still keeps it back.",
        ),
        phase(
          {
            percent: 60,
            tried: true,
            said: { text: say("차례가 되어 올림", "its turn: upgraded"), ok: true },
          },
          "탈이 없으면 비율을 넓힙니다. 60% 가 되자 이 컴퓨터도 받습니다.",
          "If nothing breaks, the share grows. At 60% this machine gets it too.",
        ),
        phase(
          {
            security: true,
            percent: 100,
            tried: true,
            said: { text: say("보안 판은 바로", "security: at once"), ok: true },
          },
          "보안 판은 나누지 않습니다. 모든 컴퓨터가 바로 받습니다.",
          "Security updates are not phased. Every machine gets them at once.",
        ),
      ],
    },
  ];
}
