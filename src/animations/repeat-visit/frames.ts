// 다시 갈 때 (NET-019, CASE-726). 시간은 again.ts 가 셈하고, 길은 첫 방문 레슨과 같다.
import { LAB } from "../first-visit/frames";
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { took, type Memory } from "./again";

/** 기억의 기한 (초). 사본은 서버의 페이지가 바뀔 때까지 쓸 수 있다 */
export const LASTS = { connection: 75, address: 300 } as const;

export interface AgainState {
  view: "saved" | "later";
  /** 지난번에 남은 것 */
  kept: readonly Memory[];
  /** 끝에 되짚어 본다 */
  sum: boolean;
  /** 지난번에 다녀온 뒤로 지난 시간 (초) */
  since: number;
  changed: boolean;
}

/** 그만큼 지난 뒤에도 남아 있는 기억 */
export function left(since: number, changed: boolean): Memory[] {
  return [
    ...(since < LASTS.connection ? (["connection"] as const) : []),
    ...(since < LASTS.address ? (["address"] as const) : []),
    ...(changed ? [] : (["copy"] as const)),
  ];
}

/** 언제 다시 가느냐에 따른 네 경우. 마지막은 그사이 페이지도 바뀐 때다 */
export const RETURNS = [
  { since: 10, changed: false },
  { since: 120, changed: false },
  { since: 600, changed: false },
  { since: 600, changed: true },
] as const;

export const describe = (s: AgainState): string => {
  if (s.view === "later" && s.sum)
    return RETURNS.map(
      ({ since, changed }) =>
        `${since} s${changed ? ", page changed" : ""}: ${took(LAB, left(since, changed))} ms`,
    ).join(" | ");
  return [
    ...(s.view === "later" ? [`${s.since} s later${s.changed ? ", page changed" : ""}`] : []),
    `kept: ${s.kept.join(", ") || "nothing"}`,
    `${took(LAB, s.kept)} ms${s.sum ? `, ${took(LAB, []) - took(LAB, s.kept)} saved` : ""}`,
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<AgainState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const saved = (
    kept: readonly Memory[],
    ko: string,
    en: string,
    sum = false,
  ): Frame<AgainState> => ({
    state: { view: "saved", kept, sum, since: 0, changed: false },
    caption: say(ko, en),
  });
  const later = (
    since: number,
    changed: boolean,
    ko: string,
    en: string,
    sum = false,
  ): Frame<AgainState> => ({
    state: { view: "later", kept: left(since, changed), sum, since, changed },
    caption: say(ko, en),
  });
  const time = (kept: readonly Memory[]) => took(LAB, kept);
  const all = ["address", "connection", "copy"] as const;

  return [
    {
      label: say("기억이 하나씩 늘면", "One memory at a time"),
      frames: [
        saved(
          [],
          `처음 간 사이트입니다. 남은 것이 없으니 다시 가도 똑같이 ${time([])} ms 가 듭니다.`,
          `A first visit. With nothing remembered, going again would take the same ${time([])} ms.`,
        ),
        saved(
          ["address"],
          `주소를 기억하고 있으면 이름을 묻지 않습니다. ${time(["address"])} ms 로 줄었습니다.`,
          `If the address is remembered, there is no need to ask for it. Down to ${time(["address"])} ms.`,
        ),
        saved(
          ["address", "connection"],
          `연결이 아직 열려 있으면 연결과 열쇠도 건너뜁니다. 바로 요청해서 ${time(["address", "connection"])} ms 입니다.`,
          `If the connection is still open, no opening and no keys. The request goes at once: ${time(["address", "connection"])} ms.`,
        ),
        saved(
          all,
          `가진 사본이 그대로인지만 묻습니다. 그대로라는 답이면 페이지가 오지 않습니다. ${time(all)} ms 입니다.`,
          `Ask only whether the copy you hold is still good. If so, no page is sent: ${time(all)} ms.`,
        ),
        saved(
          all,
          `기억 셋이 ${time([]) - time(all)} ms 를 아꼈습니다. 남은 것은 왕복 한 번과 앱의 시간뿐입니다.`,
          `Three memories saved ${time([]) - time(all)} ms. What is left is one round trip and the app's time.`,
          true,
        ),
      ],
    },
    {
      label: say("시간이 지나면", "As time goes by"),
      frames: [
        later(
          0,
          false,
          "기억에는 저마다 기한이 있습니다. 여기서는 연결이 75초, 주소가 5분입니다.",
          "Each memory has its own time limit. Here it is 75 seconds for the connection, 5 minutes for the address.",
        ),
        later(
          10,
          false,
          `10초 뒤에 다시 갑니다. 셋 다 남아 있어 ${time(all)} ms 면 됩니다.`,
          `Back after 10 seconds. All three are still there, so ${time(all)} ms is enough.`,
        ),
        later(
          120,
          false,
          `2분 뒤라면 서버가 연결을 닫았습니다. 연결과 열쇠를 다시 해서 ${time(left(120, false))} ms 입니다.`,
          `After 2 minutes the server has closed the connection. Opening and keys again: ${time(left(120, false))} ms.`,
        ),
        later(
          600,
          false,
          `10분 뒤라면 주소의 기한도 지났습니다. 이름부터 다시 물어 ${time(left(600, false))} ms 입니다.`,
          `After 10 minutes the address has run out too. The name is asked for again: ${time(left(600, false))} ms.`,
        ),
        later(
          600,
          true,
          `그사이 페이지가 바뀌었다면 새것을 받습니다. 처음과 같은 ${time([])} ms 입니다.`,
          `If the page has changed as well, the new one is sent. That is ${time([])} ms, the same as the first time.`,
        ),
        later(
          600,
          true,
          "오래 있다 갈수록 남은 기억이 적습니다. 그만큼 처음 갈 때와 가까워집니다.",
          "The longer you stay away, the less is remembered, and the closer it gets to a first visit.",
          true,
        ),
      ],
    },
  ];
}
