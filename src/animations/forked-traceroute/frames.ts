// 없는 길이 보이는 traceroute (NET-021): 갈라지는 곳 R 은 탐침마다 주소와 포트로 길을 고른다.
// 보통 traceroute 는 탐침마다 포트가 달라 저마다 다른 길로 갈 수 있고, 포트를 묶으면 늘 한 길로 간다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { PC, SERVER } from "../equal-cost-paths/frames";
import { keyOf, roadFor } from "../equal-cost-paths/key";

export type Road = "A" | "B";
export type Stop = "R" | "A1" | "A2" | "B1" | "B2";

export interface Probe {
  ttl: number;
  /** 보낸 포트와 받는 포트 */
  from: number;
  to: number;
}

export const valueOf = (p: Probe) => keyOf(PC, SERVER, p.from, p.to);
export const roadOf = (p: Probe): Road => roadFor(valueOf(p), ["A", "B"] as const);
/** TTL 이 다해 답을 보내는 라우터 */
export const answerOf = (p: Probe): Stop =>
  p.ttl === 1 ? "R" : (`${roadOf(p)}${p.ttl - 1}` as Stop);
/** 탐침이 지나간 라우터들 */
export const trail = (p: Probe): Stop[] =>
  Array.from({ length: p.ttl }, (_, i) => answerOf({ ...p, ttl: i + 1 }));

export interface TraceState {
  /** 탐침마다 포트를 바꾸나, 묶나, 홉마다 셋씩 보내나 */
  way: "changing" | "fixed" | "three";
  probes: readonly Probe[];
  /** 지금 보는 탐침이 몇째부터인가 */
  now: number | null;
  /** 화면의 줄을 이어 본다 */
  read: boolean;
}

export interface Line {
  hop: number;
  stops: Stop[];
}
/** 화면에 찍힌 줄들 */
export function lines(s: TraceState): Line[] {
  const hops = [...new Set(s.probes.map((p) => p.ttl))];
  return hops.map((hop) => ({
    hop,
    stops: s.probes.filter((p) => p.ttl === hop).map(answerOf),
  }));
}

/** 화면만 보고 이은 둘째 홉과 셋째 홉이 진짜 이어져 있나 */
export function falseLink(s: TraceState): [Stop, Stop] | null {
  if (!s.read || s.way === "three") return null;
  const [, second, third] = lines(s);
  if (!second || !third) return null;
  const [a, b] = [second.stops[0], third.stops[0]];
  return a[0] === b[0] ? null : [a, b];
}

export function describe(s: TraceState): string {
  return [
    s.way,
    lines(s)
      .map((l) => `${l.hop} ${l.stops.join(" ")}`)
      .join(" / ") || "nothing yet",
    s.now === null
      ? ""
      : `now ${s.probes
          .slice(s.now)
          .map((p) => valueOf(p))
          .join(",")}`,
    s.read ? `read ${falseLink(s)?.join("-") ?? "true path"}` : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<TraceState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (way: TraceState["way"]) => {
    const frames: Frame<TraceState>[] = [];
    let probes: readonly Probe[] = [];
    const push = (now: number | null, read: boolean, ko: string, en: string) =>
      frames.push({ state: { way, probes, now, read }, caption: say(ko, en) });
    return {
      frames,
      clear: () => {
        probes = [];
      },
      send: (more: readonly Probe[], ko: string, en: string) => {
        probes = [...probes, ...more];
        push(probes.length - more.length, false, ko, en);
      },
      look: (ko: string, en: string) => push(null, true, ko, en),
      rest: (ko: string, en: string) => push(null, false, ko, en),
    };
  };
  const probe = (ttl: number, from: number, to: number): Probe => ({ ttl, from, to });

  const usual = run("changing");
  usual.rest(
    "R 에서 길이 둘로 갈라집니다. 하나는 A1 과 A2, 하나는 B1 과 B2 를 지납니다.",
    "At R the path splits in two. One path runs through A1 and A2, the other through B1 and B2.",
  );
  usual.send(
    [probe(1, 49440, 33434)],
    "TTL 1 인 탐침은 R 에서 끝납니다. R 이 답해서 첫 줄에 R 이 찍힙니다.",
    "The probe with TTL 1 ends at R. R answers, so R is printed on line one.",
  );
  const second = probe(2, 49806, 33435);
  usual.send(
    [second],
    `TTL 2 인 탐침입니다. 주소와 포트로 셈한 값이 ${valueOf(second)} 이라 A1 에서 끝납니다.`,
    `The TTL 2 probe. Its addresses and ports work out to ${valueOf(second)}, so it ends at A1.`,
  );
  const third = probe(3, 49488, 33436);
  usual.send(
    [third],
    `TTL 3 인 탐침은 포트가 다릅니다. 값이 ${valueOf(third)} 라서 B1 을 지나 B2 에서 끝납니다.`,
    `The TTL 3 probe has other ports. The value is ${valueOf(third)}, so it passes B1 and ends at B2.`,
  );
  usual.look(
    "화면만 보면 A1 다음이 B2 입니다. 그런데 둘을 잇는 선은 없습니다.",
    "The screen says B2 comes after A1. But no cable joins the two.",
  );
  usual.clear();
  usual.send(
    [probe(1, 50420, 33434), probe(2, 49610, 33435), probe(3, 50838, 33436)],
    "한 번 더 재면 이번에는 B1 다음이 A2 입니다. 잴 때마다 길이 바뀐 듯 보입니다.",
    "Run it again and now A2 follows B1. The path seems to change every time.",
  );

  const fixed = run("fixed");
  fixed.rest(
    "이번에는 탐침마다 똑같은 포트를 적습니다. 달라지는 것은 TTL 뿐입니다.",
    "Now every probe carries the same ports. Only the TTL changes.",
  );
  const tied = [1, 2, 3].map((ttl) => probe(ttl, 40001, 53));
  fixed.send(
    tied.slice(0, 2),
    `R 이 셈한 값은 ${valueOf(tied[1])} 입니다. TTL 2 인 탐침은 A1 에서 끝납니다.`,
    `R works out ${valueOf(tied[1])}. The TTL 2 probe ends at A1.`,
  );
  fixed.send(
    tied.slice(2),
    `TTL 3 도 포트가 같으니 값이 또 ${valueOf(tied[2])} 입니다. 같은 길로 가서 A2 에서 끝납니다.`,
    `Same ports, so TTL 3 gives ${valueOf(tied[2])} again. It takes the same path and ends at A2.`,
  );
  fixed.look(
    "화면의 줄을 이으면 진짜 있는 길입니다. 몇 번을 재도 똑같이 나옵니다.",
    "Join the lines on the screen and you get a real path. Every run prints the same.",
  );
  fixed.clear();
  const other = [1, 2, 3].map((ttl) => probe(ttl, 40002, 53));
  fixed.send(
    other,
    `포트를 40002 로 바꿔 다시 재면 값이 ${valueOf(other[1])} 입니다. 이번에는 다른 길이 보입니다.`,
    `Change the port to 40002 and the value is ${valueOf(other[1])}. Now the other path shows.`,
  );

  const three = run("three");
  three.rest(
    "traceroute 는 보통 홉마다 탐침을 셋씩 보냅니다. 포트는 셋이 저마다 다릅니다.",
    "traceroute normally sends three probes per hop, each with different ports.",
  );
  three.send(
    [probe(2, 51842, 33437), probe(2, 51942, 33438), probe(2, 52100, 33439)],
    "TTL 2 인 셋 가운데 둘은 A1 에서, 하나는 B1 에서 끝났습니다. 한 줄에 둘 다 찍힙니다.",
    "Of the three with TTL 2, two end at A1 and one at B1. Both are printed on one line.",
  );
  three.send(
    [probe(3, 52590, 33440), probe(3, 52922, 33441), probe(3, 53312, 33442)],
    "TTL 3 인 셋도 B2 와 A2 로 나뉩니다. 앞줄의 차례와는 아무 상관이 없습니다.",
    "The three with TTL 3 split as well, between B2 and A2. The order has nothing to do with line 2.",
  );
  three.look(
    "한 줄에 주소가 둘이면 고장이 아닙니다. 그 앞에서 길이 갈라졌다는 뜻입니다.",
    "Two addresses on one line are not a fault. They mean the path split somewhere before.",
  );

  return [
    { label: say("탐침마다 다른 포트", "Different ports"), frames: usual.frames },
    { label: say("포트를 묶으면", "The same ports"), frames: fixed.frames },
    { label: say("셋씩 보내면", "Three per hop"), frames: three.frames },
  ];
}
