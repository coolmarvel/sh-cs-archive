// 비용이 같은 길 둘에 나눠 보내기 (NET-021): 표에 다음 홉이 둘이면 흐름마다 하나를 골라, 같은 흐름은 늘 같은 길로 보낸다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { keyOf, roadFor } from "./key";

export type Road = "A" | "B" | "C";

export const PC = "10.1.0.1";
export const SERVER = "10.9.0.1";
export const NET = "10.9.0.0/24";
const HTTPS = 443;

/** 연결 하나의 값. ports 가 false 면 주소 둘만 넣는다 */
export const flowKey = (port: number, ports = true) =>
  ports ? keyOf(PC, SERVER, port, HTTPS) : keyOf(PC, SERVER);

export interface ForkState {
  view: "fork";
  /** 표에 적힌 다음 홉들 */
  hops: readonly Road[];
  /** 셈에 포트를 넣나 */
  ports: boolean;
  /** 본 연결들의 보낸 포트 */
  flows: readonly number[];
  /** 지금 지나가는 패킷: 어느 연결의 몇 번째인가 */
  packet: { port: number; nth: number } | null;
  /** 연결을 이만큼 셈해 본 결과 */
  many: number;
  /** 연결 하나가 길 하나만 쓰는 것을 본다 */
  single: boolean;
}

export interface RegionState {
  view: "regions";
  /** 살아 있는 길들 */
  hops: readonly Road[];
  /** 값을 셈해 놓은 흐름이 보이나 */
  keys: readonly number[];
  /** 앞 단계의 길들. 옮겨 간 흐름을 셀 때 견준다 */
  before: readonly Road[];
  done: boolean;
}

export type ShareState = ForkState | RegionState;

export const pathOf = (s: ForkState, port: number): Road =>
  roadFor(flowKey(port, s.ports), s.hops) as Road;

/** 포트 40001 부터 n 개를 셈해 길마다 센다 */
export function tally(n: number, hops: readonly Road[]): Record<string, number> {
  const seen: Record<string, number> = {};
  for (let i = 1; i <= n; i++) {
    const road = roadFor(flowKey(40000 + i), hops);
    seen[road] = (seen[road] ?? 0) + 1;
  }
  return seen;
}

/** 길이 바뀌어 옮겨 간 흐름의 값들 */
export const movers = (s: RegionState) =>
  s.keys.filter((k) => roadFor(k, s.before) !== roadFor(k, s.hops));

/** 셋째 시나리오에서 보는 연결들. 값이 5 부터 10씩 떨어진 열 */
export const PORTS = [
  40081, 40063, 40055, 40089, 40079, 40391, 40094, 40042, 40025, 40178,
] as const;

export function describe(s: ShareState): string {
  if (s.view === "regions")
    return `roads ${s.hops.join("")} | ${s.keys.map((k) => `${k}${roadFor(k, s.hops)}`).join(" ")} | moved ${movers(s).length}${s.done ? " | done" : ""}`;
  return [
    `next hops ${s.hops.join(",") || "none"}`,
    s.ports ? "addresses and ports" : "addresses only",
    s.flows.map((p) => `${p}:${flowKey(p, s.ports)}${s.hops.length ? pathOf(s, p) : ""}`).join(" "),
    s.packet ? `packet ${s.packet.port}#${s.packet.nth}` : "",
    s.many ? JSON.stringify(tally(s.many, s.hops)) : "",
    s.single ? "one connection" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<ShareState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const both: readonly Road[] = ["A", "B"];

  const fork = (start: Partial<ForkState>) => {
    const frames: Frame<ShareState>[] = [];
    let s: ForkState = {
      view: "fork",
      hops: [],
      ports: true,
      flows: [],
      packet: null,
      many: 0,
      single: false,
      ...start,
    };
    return {
      frames,
      show: (change: Partial<ForkState>, ko: string, en: string) => {
        s = { ...s, packet: null, ...change };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  };

  const one = fork({});
  one.show(
    {},
    "R 에서 서버 쪽으로 가는 길이 둘입니다. A 로 가나 B 로 가나 비용이 20 입니다.",
    "From R there are two paths to the server. Through A or through B, the cost is 20.",
  );
  one.show(
    { hops: both },
    "하나를 버릴 까닭이 없으니 둘 다 적습니다. 목적지 하나에 다음 홉이 둘입니다.",
    "Neither is worse, so both are written down: one destination, two next hops.",
  );
  one.show(
    { flows: [40001], packet: { port: 40001, nth: 1 } },
    `포트 40001 의 패킷입니다. 주소와 포트로 셈한 값이 ${flowKey(40001)} 이라 A 로 보냅니다.`,
    `A packet from port 40001. Its addresses and ports work out to ${flowKey(40001)}, so it goes to A.`,
  );
  one.show(
    { packet: { port: 40001, nth: 2 } },
    `같은 연결의 다음 패킷도 셈하면 ${flowKey(40001)} 입니다. 또 A 로 가니 차례가 지켜집니다.`,
    `The next packet of the same connection also gives ${flowKey(40001)}. A again, so order is kept.`,
  );
  one.show(
    { flows: [40001, 40002], packet: { port: 40002, nth: 1 } },
    `포트 40002 는 셈한 값이 ${flowKey(40002)} 입니다. 이 연결의 패킷은 모두 B 로 갑니다.`,
    `Port 40002 works out to ${flowKey(40002)}. Every packet of this connection goes to B.`,
  );
  const seen = tally(200, both);
  one.show(
    { many: 200 },
    `연결 200개를 셈하면 ${seen.A}개와 ${seen.B}개로 나뉩니다. 연결마다 적어 둘 것도 없습니다.`,
    `200 connections split ${seen.A} to ${seen.B}, and nothing has to be remembered per connection.`,
  );

  const six = [40001, 40002, 40003, 40004, 40005, 40006];
  const what = fork({ hops: both, ports: false });
  what.show(
    {},
    "이번에는 주소 둘만 넣고 셈합니다. PC 가 같은 서버에 연결 여섯을 엽니다.",
    "Now only the two addresses go into the sum. The PC opens six connections to one server.",
  );
  what.show(
    { flows: six },
    `주소가 같으니 값도 모두 ${flowKey(40001, false)} 입니다. 여섯이 다 A 로 가고 B 는 놉니다.`,
    `Same addresses, same value: all six give ${flowKey(40001, false)} and go to A. B sits idle.`,
  );
  what.show(
    { ports: true },
    "포트까지 넣으면 연결마다 값이 달라집니다. 셋은 A 로, 셋은 B 로 갑니다.",
    "With the ports added, each connection gets its own value. Three go to A, three to B.",
  );
  what.show(
    { single: true, flows: [40002] },
    "그래도 연결 하나는 길 하나입니다. 큰 파일 하나를 보낼 때 A 는 거들지 못합니다.",
    "Still, one connection uses one path. For a single big file, A cannot lend a hand.",
  );

  const all: readonly Road[] = ["A", "B", "C"];
  const keys = PORTS.map((p) => flowKey(p));
  const frames: Frame<ShareState>[] = [];
  let r: RegionState = { view: "regions", hops: all, keys: [], before: all, done: false };
  const show = (change: Partial<RegionState>, ko: string, en: string) => {
    r = { ...r, before: r.hops, ...change };
    frames.push({ state: r, caption: say(ko, en) });
  };
  show(
    {},
    "이번에는 길이 셋입니다. 0 부터 99 까지를 셋으로 나눠 한 구간씩 맡깁니다.",
    "Three paths this time. The values 0 to 99 are cut into three, one part for each path.",
  );
  show(
    { keys },
    "연결 열 개의 값을 놓았습니다. 저마다 제 값이 놓인 구간의 길로 갑니다.",
    "Ten connections, placed by their values. Each uses the path whose part it falls in.",
  );
  show(
    { hops: ["A", "C"] },
    "B 가 끊기면 남은 둘이 반씩 맡습니다. B 를 쓰던 연결만 옮겨 갑니다.",
    "B goes down and the other two take half each. Only the connections that used B move.",
  );
  show(
    { hops: all },
    "B 가 돌아오면 구간도 셋으로 돌아갑니다. 옮겨 갔던 연결도 B 로 돌아옵니다.",
    "When B returns, there are three parts again, and those connections go back to B.",
  );
  show(
    { hops: ["A", "B"] },
    "이번에는 C 가 끊깁니다. 경계가 밀려서 멀쩡한 B 를 쓰던 연결도 둘 옮겨 갑니다.",
    "Now C goes down. The borders shift, so two connections move off B, which was fine.",
  );
  show(
    { before: ["A", "B"], done: true },
    "옮겨 간 연결도 끊기지는 않습니다. 두 끝은 가운데 길이 바뀐 것을 모릅니다.",
    "Even the ones that moved are not cut off. The two ends never learn that the path changed.",
  );

  return [
    { label: say("흐름마다 하나", "One path per flow"), frames: one.frames },
    { label: say("무엇으로 셈하나", "What goes in"), frames: what.frames },
    { label: say("길이 빠지면", "When a path drops"), frames },
  ];
}
