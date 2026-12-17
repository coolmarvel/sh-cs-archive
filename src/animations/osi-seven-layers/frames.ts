// OSI 일곱 계층이 하는 일 (NET-002). 첫 시나리오는 한 층씩 꺼내 하는 일을 보고, 둘째는 아래 두 층만 바꿔 끼운다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale, Localized } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface LayerInfo {
  n: number;
  name: Localized;
  /** 장면에 띄우는 한 줄: 이 층이 하는 일 */
  job: Localized;
}

/** 위에서부터. 자바로 치면 enum OsiLayer */
export const LAYERS: readonly LayerInfo[] = [
  {
    n: 7,
    name: { ko: "응용", en: "Application" },
    job: { ko: "프로그램이 쓰는 기능", en: "What programs use" },
  },
  {
    n: 6,
    name: { ko: "표현", en: "Presentation" },
    job: { ko: "글자를 바이트로", en: "Text into bytes" },
  },
  {
    n: 5,
    name: { ko: "세션", en: "Session" },
    job: { ko: "대화를 열고 닫기", en: "Open and close a talk" },
  },
  {
    n: 4,
    name: { ko: "전송", en: "Transport" },
    job: { ko: "프로그램에서 프로그램으로", en: "Program to program" },
  },
  {
    n: 3,
    name: { ko: "네트워크", en: "Network" },
    job: { ko: "여러 네트워크를 건너기", en: "Across many networks" },
  },
  {
    n: 2,
    name: { ko: "데이터 링크", en: "Data link" },
    job: { ko: "바로 옆 장비까지", en: "To the next device" },
  },
  {
    n: 1,
    name: { ko: "물리", en: "Physical" },
    job: { ko: "0 과 1 을 신호로", en: "0s and 1s as signals" },
  },
];

/** 아래 두 층의 모습: names 는 이름만, wired 는 케이블, pulled 는 뽑음, ready 는 무선을 옆에 둠, wireless 는 끼움 */
export type Bottom = "names" | "wired" | "pulled" | "ready" | "wireless";

export interface SevenState {
  /** 지금 꺼내 보는 층 */
  at: number | null;
  /** 이미 본 층 */
  seen: readonly number[];
  bottom: Bottom;
  /** 더미가 가운데에 서 있나 (한 층을 꺼내 볼 때는 자리를 비켜 준다) */
  centered: boolean;
}

export function describe(s: SevenState): string {
  const name = LAYERS.find((l) => l.n === s.at)?.name.en;
  const out = s.at ? `layer ${s.at} ${name} pulled out` : "stack of seven";
  return `${out} | seen ${s.seen.join(" ") || "none"} | bottom two ${s.bottom}`;
}

const TALK: readonly Localized[] = [
  {
    ko: "7계층 응용: 브라우저나 메신저 같은 프로그램이 쓰는 기능입니다.",
    en: "Layer 7, application: what programs such as browsers and messengers use.",
  },
  {
    ko: "6계층 표현: 글자를 바이트로 바꾸는 일처럼 데이터의 모양을 맡습니다.",
    en: "Layer 6, presentation: the form of the data, such as turning text into bytes.",
  },
  {
    ko: "5계층 세션: 주고받기를 시작하고, 이어 가고, 끝냅니다.",
    en: "Layer 5, session: it starts an exchange, keeps it going and ends it.",
  },
  {
    ko: "4계층 전송: 데이터를 조각으로 나눠 상대 프로그램까지 챙깁니다.",
    en: "Layer 4, transport: it cuts data into pieces and sees them to the other program.",
  },
  {
    ko: "3계층 네트워크: 주소를 보고 여러 네트워크를 건너는 길을 고릅니다.",
    en: "Layer 3, network: it reads the address and picks a path across networks.",
  },
  {
    ko: "2계층 데이터 링크: 바로 이웃한 장비까지 나릅니다.",
    en: "Layer 2, data link: it carries data to the device right next to it.",
  },
  {
    ko: "1계층 물리: 0 과 1 을 전기, 빛, 전파 신호로 바꿔 내보냅니다.",
    en: "Layer 1, physical: it sends 0s and 1s out as electrical, light or radio signals.",
  },
];

export function scenarios(locale: Locale): Scenario<SevenState>[] {
  const say = (t: Localized) => t[locale];
  const tour: Frame<SevenState>[] = [];
  const all = LAYERS.map((l) => l.n);

  tour.push({
    state: { at: null, seen: [], bottom: "names", centered: true },
    caption: say({
      ko: "통신에는 할 일이 많습니다. 그 일을 일곱 층으로 나눠 맡깁니다.",
      en: "Communication is a lot of work, so it is split among seven layers.",
    }),
  });
  LAYERS.forEach((layer, i) =>
    tour.push({
      state: { at: layer.n, seen: all.slice(0, i), bottom: "names", centered: false },
      caption: say(TALK[i]),
    }),
  );
  tour.push({
    state: { at: null, seen: all, bottom: "names", centered: true },
    caption: say({
      ko: "위층은 바로 아래층에게만 맡깁니다. 그래서 층마다 따로 만듭니다.",
      en: "Each layer hands work only to the one below, so each can be built on its own.",
    }),
  });

  const swap: [Bottom, readonly number[], Localized][] = [
    [
      "wired",
      [],
      {
        ko: "노트북이 케이블로 연결되어 있습니다. 맨 아래 두 층의 일입니다.",
        en: "The laptop is on a cable. That is the work of the bottom two layers.",
      },
    ],
    [
      "pulled",
      [],
      {
        ko: "케이블을 뽑으면 그 두 층만 빠집니다.",
        en: "Pull the cable, and only those two layers come out.",
      },
    ],
    [
      "ready",
      [],
      {
        ko: "하는 일이 같은 무선용 두 층을 가져옵니다.",
        en: "Bring in two wireless layers that do the same jobs.",
      },
    ],
    ["wireless", [], { ko: "빈자리에 그대로 끼웁니다.", en: "They fit straight into the gap." }],
    [
      "wireless",
      [7, 6, 5, 4, 3],
      {
        ko: "위의 다섯 층은 그대로입니다. 브라우저는 고칠 것이 없습니다.",
        en: "The five layers above did not change. The browser needs no fix.",
      },
    ],
  ];
  return [
    { label: locale === "ko" ? "하는 일" : "The seven jobs", frames: tour },
    {
      label: locale === "ko" ? "두 층만 바꾸기" : "Swap two layers",
      frames: swap.map(([bottom, seen, text]) => ({
        state: { at: null, seen, bottom, centered: true },
        caption: say(text),
      })),
    },
  ];
}
