// 해피 아이볼스 (NET-018, CASE-719). 겨루는 규칙은 race.ts, 왕복 시간과 표는 실험에서 잰 값이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { HEAD_START, barAt, race, type Bar, type Family, type Race } from "./race";

export const HOST = "www.example.com";
export const ADDRESS: Record<Family, string> = { six: "2001:db8:3::10", four: "203.0.113.10" };
/** 보통의 왕복과, 멀리 돌아가는 IPv6 의 왕복 */
export const NEAR = 100;
export const FAR = 250;
/** IPv6 가 답하지 않을 때 IPv4 가 열리기까지. 하나씩 차례로 하는 프로그램은 앞의 것이 포기될 때까지 기다린다 */
export const MEASURED = {
  together: { asked: "200 ms", opened: "300 ms" },
  inTurn: { asked: "136 s", opened: "136 s" },
} as const;

/** 끝의 표에서 견주는 IPv6 의 왕복. null 은 답이 없는 길 */
export const PATHS = [NEAR, FAR, 400, null] as const;

export interface HappyState {
  /** DNS 의 답이 왔나 */
  known: boolean;
  /** 첫 연결을 청한 뒤 지난 시간. 아직이면 null */
  clock: number | null;
  bars: Record<Family, Bar | null>;
  /** 열린 쪽 */
  open: Family | null;
  /** 답이 없는 길 */
  dead: Family | null;
  /** 끝의 표: 해 보는 법, 또는 IPv6 의 왕복에 따라 쓰는 쪽 */
  table: "ways" | "paths" | null;
}

export function describe(s: HappyState): string {
  const bar = (family: Family) => {
    const b = s.bars[family];
    return b ? `${family} ${b.state} ${b.from}-${b.to}` : `${family} not started`;
  };
  return [
    s.known ? "both addresses known" : "asking DNS for both",
    s.clock === null ? "no clock" : `${s.clock} ms`,
    bar("six"),
    bar("four"),
    ...(s.dead ? [`${s.dead} never answers`] : []),
    s.open ? `using ${s.open}` : "nothing open",
    ...(s.table === "ways"
      ? Object.entries(MEASURED).map(([way, m]) => `${way}: asked ${m.asked}, open ${m.opened}`)
      : []),
    ...(s.table === "paths"
      ? PATHS.map((six) => {
          const { winner, runners } = race(six, NEAR);
          return `IPv6 ${six ?? "dead"}: ${winner} at ${runners[winner!]!.opens}`;
        })
      : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<HappyState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(run: Race) {
    const frames: Frame<HappyState>[] = [];
    const dead = (["six", "four"] as const).find((f) => run.runners[f]?.opens === null) ?? null;
    const push = (state: Partial<HappyState>, ko: string, en: string) =>
      frames.push({
        state: {
          known: true,
          clock: null,
          bars: { six: null, four: null },
          open: null,
          dead,
          table: null,
          ...state,
        },
        caption: say(ko, en),
      });
    const at = (clock: number): Partial<HappyState> => {
      const bars = { six: barAt(run, "six", clock), four: barAt(run, "four", clock) };
      const open = (["six", "four"] as const).find((f) => bars[f]?.state === "open") ?? null;
      return { clock, bars, open };
    };
    return { frames, push, at };
  }

  const fine = story(race(NEAR, NEAR));
  fine.push(
    { known: false },
    "이름 하나에 주소가 둘일 수 있습니다. 브라우저는 IPv6 와 IPv4 주소를 함께 묻습니다.",
    "One name can have two addresses. The browser asks for the IPv6 and the IPv4 address together.",
  );
  fine.push(
    fine.at(0),
    "답이 둘 다 왔습니다. IPv6 로 먼저 연결을 청하고, IPv4 는 잠시 기다립니다.",
    "Both answers are in. The browser asks to connect over IPv6 first and holds IPv4 back.",
  );
  fine.push(
    fine.at(NEAR),
    "100 ms 만에 답이 와서 IPv6 가 열렸습니다. 이 연결로 페이지를 받습니다.",
    "The answer is back after 100 ms and IPv6 is open. The page comes over this connection.",
  );
  fine.push(
    fine.at(HEAD_START),
    "200 ms 안에 열렸으니 IPv4 는 출발하지 않습니다. 연결은 하나만 만들었습니다.",
    "It opened within 200 ms, so IPv4 never starts. Just one connection was made.",
  );

  const blocked = story(race(null, NEAR));
  blocked.push(
    blocked.at(0),
    "이번에는 IPv6 로 가는 길이 어딘가 막혀 있습니다. 그래도 IPv6 로 먼저 청합니다.",
    "This time the IPv6 path is broken somewhere. The browser still asks over IPv6 first.",
  );
  blocked.push(
    blocked.at(NEAR),
    "100 ms 가 지나도 답이 없습니다. 막힌 것인지 느린 것인지는 아직 알 수 없습니다.",
    "After 100 ms there is no answer. Broken or just slow? There is no telling yet.",
  );
  blocked.push(
    blocked.at(HEAD_START),
    "200 ms 가 되면 IPv4 로도 청합니다. IPv6 쪽도 그만두지 않고 함께 기다립니다.",
    "At 200 ms the browser asks over IPv4 too. It does not give up on IPv6 but waits for both.",
  );
  blocked.push(
    blocked.at(HEAD_START + NEAR),
    "300 ms 에 IPv4 가 먼저 열렸습니다. 이것을 쓰고 IPv6 쪽은 거둡니다.",
    "At 300 ms IPv4 opens first. The browser uses it and drops the IPv6 attempt.",
  );
  blocked.push(
    { ...blocked.at(HEAD_START + NEAR), table: "ways" },
    "늦어진 것은 200 ms 뿐입니다. 하나씩 차례로 해 보는 프로그램은 2분 넘게 멈춰 있었습니다.",
    "The delay is just 200 ms. A program that tries one at a time was stuck for over two minutes.",
  );

  const slow = story(race(FAR, NEAR));
  slow.push(
    slow.at(0),
    "이번에는 IPv6 길이 멀리 돌아갑니다. 왕복이 250 ms 입니다. IPv4 는 100 ms 입니다.",
    "This time the IPv6 path takes a long way around: 250 ms there and back, against 100 ms for IPv4.",
  );
  slow.push(
    slow.at(HEAD_START),
    "200 ms 가 되어도 답이 없어 IPv4 로도 청합니다. 이제 둘이 함께 달립니다.",
    "At 200 ms there is still no answer, so IPv4 starts as well. Now both are running.",
  );
  slow.push(
    slow.at(FAR),
    "250 ms 에 IPv6 가 먼저 열렸습니다. 먼저 열린 쪽을 쓰고 IPv4 는 거둡니다.",
    "At 250 ms IPv6 opens first. The browser uses whichever opens first and drops IPv4.",
  );
  slow.push(
    slow.at(HEAD_START + NEAR),
    "300 ms 에 IPv4 의 답도 왔지만 늦었습니다. 이미 거둔 연결이라 필요 없다고 알립니다.",
    "At 300 ms the IPv4 answer arrives, too late. That attempt was already dropped, so it is turned away.",
  );
  slow.push(
    { ...slow.at(HEAD_START + NEAR), table: "paths" },
    "먼저 열린 쪽을 씁니다. IPv6 는 먼저 떠나니 300 ms 안에만 답이 오면 이깁니다.",
    "Whichever opens first is used. With its head start, IPv6 wins if it answers within 300 ms.",
  );

  return [
    { label: say("둘 다 될 때", "Both work"), frames: fine.frames },
    { label: say("IPv6 가 막히면", "IPv6 is broken"), frames: blocked.frames },
    { label: say("IPv6 가 느리면", "IPv6 is slow"), frames: slow.frames },
  ];
}
