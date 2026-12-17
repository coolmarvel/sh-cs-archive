// 장비는 몇 계층까지 보나 (NET-002). 프레임 하나가 허브, 스위치, 라우터, L4 부하 분산 장비를 차례로 지난다.
// 장비마다 자기 계층까지만 상자를 연다. 라우터를 지나면 TTL 이 1 줄고 이더넷 헤더와 FCS 는 새것이 된다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale, Localized } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import type { Part } from "../encapsulation/parts";

export type Box = { kind: "hub" | "switch" | "router" | "balancer"; layer: 1 | 2 | 3 | 4 };

export const DEVICES: readonly Box[] = [
  { kind: "hub", layer: 1 },
  { kind: "switch", layer: 2 },
  { kind: "router", layer: 3 },
  { kind: "balancer", layer: 4 },
];

/** 조각을 읽는 계층 */
export const LAYER_OF: Partial<Record<Part, number>> = { ETH: 2, FCS: 2, IP: 3, TCP: 4 };
export const PARTS: readonly Part[] = ["ETH", "IP", "TCP", "DATA", "FCS"];

/** 장비가 여는 조각: 자기 계층까지 */
export const opens = (layer: number): Part[] =>
  PARTS.filter((p) => (LAYER_OF[p] ?? Infinity) <= layer);

export interface PassState {
  /** 지금 있는 장비의 차례. null 이면 출발 전이거나 다 지난 뒤 */
  at: number | null;
  /** 지나온 장비 수 */
  passed: number;
  open: readonly Part[];
  /** 이번에 짚는 조각: 읽거나 바꾼 것, 마지막 단계에서는 아무도 열지 않은 데이터 */
  hot: readonly Part[];
  /** 읽은 값. 앞이 넓은 화면, 뒤가 좁은 화면 */
  note: readonly [string, string] | null;
  /** 프레임이 몇 번째 것인가. 라우터가 새로 싸면 2 */
  frameNo: 1 | 2;
  ttl: number;
}

export function describe(s: PassState): string {
  const where =
    s.at === null ? (s.passed ? "past all devices" : "before the hub") : `at ${DEVICES[s.at].kind}`;
  return `${where} | opens ${s.open.join(" ") || "nothing"} | frame ${s.frameNo}, TTL ${s.ttl}${s.note ? ` | ${s.note[0]}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<PassState>[] {
  const frames: Frame<PassState>[] = [];
  let s: PassState = {
    at: null,
    passed: 0,
    open: [],
    hot: [],
    note: null,
    frameNo: 1,
    ttl: 64,
  };
  const push = (next: Partial<PassState>, caption: Localized) => {
    s = { ...s, hot: [], note: null, ...next };
    frames.push({ state: s, caption: caption[locale] });
  };
  push(
    {},
    {
      ko: "프레임 하나가 장비 넷을 차례로 지나갑니다.",
      en: "One frame passes through four devices in turn.",
    },
  );
  push(
    { at: 0, passed: 0, open: opens(1) },
    {
      ko: "허브는 상자를 열지 않습니다. 들어온 신호를 되풀이할 뿐입니다.",
      en: "A hub opens nothing. It only repeats the signal it gets.",
    },
  );
  push(
    {
      at: 1,
      passed: 1,
      open: opens(2),
      hot: ["ETH"],
      note: ["MAC 00:00:5E:00:53:01", "MAC ..:53:01"],
    },
    {
      ko: "스위치는 이더넷 헤더의 도착 MAC 을 보고 내보낼 포트를 고릅니다.",
      en: "A switch reads the destination MAC and picks the port to send it out.",
    },
  );
  push(
    {
      at: 2,
      passed: 2,
      open: opens(3),
      hot: ["IP"],
      note: ["IP 198.51.100.20", "IP 198.51.100.20"],
    },
    {
      ko: "라우터는 한 겹 더 엽니다. 도착 IP 주소로 다음 길을 고릅니다.",
      en: "A router opens one more box and picks the next hop by the IP address.",
    },
  );
  const ttl = s.ttl - 1;
  push(
    {
      hot: ["ETH", "IP", "FCS"],
      note: [`TTL ${s.ttl} -> ${ttl}`, `TTL ${s.ttl} -> ${ttl}`],
      frameNo: 2,
      ttl,
    },
    {
      ko: "넘기기 전에 TTL 을 1 줄이고, 프레임은 새로 만듭니다.",
      en: "Before passing it on, it takes 1 off the TTL and builds a new frame.",
    },
  );
  push(
    { at: 3, passed: 3, open: opens(4), hot: ["TCP"], note: ["port 5000", "port 5000"] },
    {
      ko: "L4 부하 분산 장비는 포트까지 보고 보낼 서버를 고릅니다.",
      en: "An L4 load balancer looks as far as the port to pick a server.",
    },
  );
  push(
    { at: null, passed: 4, open: [], hot: ["DATA"] },
    {
      ko: "맨 안쪽 데이터는 네 장비 가운데 누구도 열지 않았습니다.",
      en: "None of the four devices opened the data in the middle.",
    },
  );
  return [{ label: locale === "ko" ? "장비 넷 지나기" : "Four devices", frames }];
}
