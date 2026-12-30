// 온 길을 거꾸로 따져 보기 (NET-021, RFC 3704): 보낸 주소로 돌아간다면 어느 선으로 나갈지를 라우팅 표에서 찾아, 들어온 선과 견준다.
// 셋을 보낸 결과는 리눅스 7.0 의 rp_filter 로 잰 것과 같다.
import { maskOf, toInt } from "@/lib/ipv4";
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 라우터에 붙은 선. two 장면에서는 바깥쪽 선이 둘이다 */
export type Line = "customer" | "outside" | "line1" | "line2";
export type Mode = "off" | "strict" | "loose";
export interface Route {
  net: string;
  bits: number;
  line: Line;
}

export const SERVER = "203.0.113.1";
export const OWN = "192.0.2.10";
export const VICTIM = "198.51.100.7";
export const NOWHERE = "10.9.9.9";
export const ONE: readonly Route[] = [
  { net: "192.0.2.0", bits: 24, line: "customer" },
  { net: "198.51.100.0", bits: 24, line: "outside" },
  { net: "203.0.113.0", bits: 24, line: "outside" },
];
export const TWO: readonly Route[] = [
  { net: "192.0.2.0", bits: 24, line: "customer" },
  { net: "203.0.113.0", bits: 24, line: "line1" },
];
export const DEFAULT: Route = { net: "0.0.0.0", bits: 0, line: "outside" };

/** 이 주소로 돌아가는 줄. 가장 긴 접두사를 고른다 */
export const wayBack = (routes: readonly Route[], source: string): Route | undefined =>
  routes
    .filter(({ net, bits }) => (toInt(source) & maskOf(bits)) >>> 0 === toInt(net))
    .sort((a, b) => b.bits - a.bits)[0];

/** 들여보내나. 엄격하면 들어온 선과 같아야 하고, 느슨하면 줄이 있기만 하면 된다 */
export function passes(mode: Mode, routes: readonly Route[], source: string, cameIn: Line) {
  const way = wayBack(routes, source);
  return mode === "off" || (mode === "strict" ? way?.line === cameIn : way !== undefined);
}

export const SOURCES = [OWN, VICTIM, NOWHERE] as const;
export interface Trial {
  key: string;
  mode: Mode;
  routes: readonly Route[];
}
export const TRIALS: readonly Trial[] = [
  { key: "off", mode: "off", routes: ONE },
  { key: "strict", mode: "strict", routes: ONE },
  { key: "loose", mode: "loose", routes: ONE },
  { key: "default", mode: "loose", routes: [...ONE, DEFAULT] },
];

export interface ReverseState {
  view: "one" | "two" | "grid";
  /** 봉투에 적힌 보낸 주소와 받는 주소 */
  packet: { from: string; to: string } | null;
  /** 그 봉투가 지금 있는 곳 */
  at: "customer" | "outside" | "server" | "victim" | "line1" | "line2" | "home" | null;
  /** 라우터가 표에서 찾은 줄 */
  found: string | null;
  verdict: "pass" | "drop" | null;
  /** grid: 채운 칸의 수 */
  shown: number;
}

export function describe(s: ReverseState): string {
  if (s.view === "grid") return `${s.shown} of ${TRIALS.length} columns`;
  return [
    s.view,
    s.packet ? `${s.packet.from} to ${s.packet.to} at ${s.at}` : "nothing sent",
    s.found ? `back via ${s.found}` : "",
    s.verdict ?? "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<ReverseState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (view: ReverseState["view"]) => {
    const frames: Frame<ReverseState>[] = [];
    return {
      frames,
      show: (change: Partial<ReverseState>, ko: string, en: string) => {
        frames.push({
          state: {
            view,
            packet: null,
            at: null,
            found: null,
            verdict: null,
            shown: 0,
            ...change,
          },
          caption: say(ko, en),
        });
      },
    };
  };
  const key = (routes: readonly Route[], source: string) => wayBack(routes, source)?.net ?? null;

  const fake = run("one");
  const honest = { from: OWN, to: SERVER };
  const lie = { from: VICTIM, to: SERVER };
  fake.show(
    { packet: honest, at: "customer" },
    "패킷에는 보낸 주소를 적는 칸이 있습니다. 보내는 쪽이 스스로 적습니다.",
    "Every packet has a field for the sender's address. The sender fills it in.",
  );
  fake.show(
    { packet: lie, at: "server" },
    "그 칸에 남의 주소를 적었습니다. 라우터는 받는 주소만 보므로 서버까지 갑니다.",
    "Someone writes another person's address there. Routers look only at the destination, so it gets there.",
  );
  fake.show(
    { packet: { from: SERVER, to: VICTIM }, at: "victim" },
    "서버는 적힌 주소로 답합니다. 묻지도 않은 사람에게 답이 갑니다.",
    "The server answers the address it reads. The reply goes to someone who never asked.",
  );
  fake.show(
    { packet: lie, at: "customer", found: key(ONE, VICTIM) },
    "라우터가 거꾸로 따져 봅니다. 이 주소로 돌아간다면 어느 선으로 나갈까요? 바깥쪽입니다.",
    "Now the router checks backwards. Which link would lead back to this address? The outside one.",
  );
  fake.show(
    {
      packet: lie,
      at: "customer",
      found: key(ONE, VICTIM),
      verdict: passes("strict", ONE, VICTIM, "customer") ? "pass" : "drop",
    },
    "그런데 패킷은 고객 쪽 선으로 들어왔습니다. 앞뒤가 맞지 않아 버립니다.",
    "But the packet came in on the customer's link. That does not add up, so it is dropped.",
  );

  const two = run("two");
  const back = { from: SERVER, to: OWN };
  two.show(
    { packet: { from: OWN, to: SERVER }, at: "line1" },
    "바깥으로 가는 선이 둘입니다. 표에는 선 1 이라고 적혀 있어 요청은 선 1 로 나갑니다.",
    "Two links lead outside. The table says link 1, so the request leaves on link 1.",
  );
  two.show(
    { packet: back, at: "line2" },
    "답은 선 2 로 돌아옵니다. 바깥에서는 그쪽이 가까웠습니다. 속인 주소는 없습니다.",
    "The answer returns on link 2, which was closer from out there. No address is faked.",
  );
  two.show(
    {
      packet: back,
      at: "line2",
      found: key(TWO, SERVER),
      verdict: passes("strict", TWO, SERVER, "line2") ? "pass" : "drop",
    },
    "엄격한 검사는 이것도 버립니다. 돌아갈 선은 1 인데 2 로 들어왔기 때문입니다.",
    "A strict check drops this too. The way back is link 1, yet it came in on link 2.",
  );
  two.show(
    {
      packet: back,
      at: "home",
      found: key(TWO, SERVER),
      verdict: passes("loose", TWO, SERVER, "line2") ? "pass" : "drop",
    },
    "느슨한 검사는 선을 묻지 않습니다. 표에 돌아갈 길이 있기만 하면 들여보냅니다.",
    "A loose check does not ask which link. If the table has any way back, the packet may enter.",
  );

  const grid = run("grid");
  grid.show(
    { shown: 0 },
    "고객 쪽에서 셋을 보냅니다. 제 주소, 남의 주소, 라우터의 표에 없는 주소입니다.",
    "The customer sends three: its own address, someone else's, and one the router's table lacks.",
  );
  grid.show(
    { shown: 1 },
    "따져 보지 않으면 셋 다 서버에 닿습니다.",
    "With no check, all three reach the server.",
  );
  grid.show(
    { shown: 2 },
    "엄격하게 따지면 제 주소만 지나갑니다.",
    "With the strict check, only its own address passes.",
  );
  grid.show(
    { shown: 3 },
    "느슨하게 따지면 남의 주소도 지나갑니다. 표에 돌아갈 길이 있기 때문입니다.",
    "With the loose check, someone else's address passes too: the table has a way back to it.",
  );
  grid.show(
    { shown: 4 },
    "기본 길까지 있으면 셋 다 지나갑니다. 어떤 주소든 돌아갈 길이 있는 셈입니다.",
    "Add a default route and all three pass, since every address now has some way back.",
  );

  return [
    { label: say("속인 주소", "Faked address"), frames: fake.frames },
    { label: say("선이 둘이면", "Two links"), frames: two.frames },
    { label: say("셋을 보내면", "Three senders"), frames: grid.frames },
  ];
}
