// 바깥에서 보이는 내 주소 묻기 (NET-024): 서버가 받은 패킷의 출발지를 답의 본문에 베껴 적는다. 헤더는 공유기가 고치지만 본문은 그대로 온다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { dotted, toInt } from "@/lib/ipv4";
import type { Frame } from "@/lib/player/player";

export const INSIDE = "192.168.0.10:5000";
export const SERVER = "192.0.2.50:3478";
/** 공유기의 바깥 주소와, 사업자의 NAT 까지 둘일 때의 바깥 주소들 (집에서 가까운 것부터) */
export const ONE = ["198.51.100.40:5000"] as const;
export const TWO = ["100.64.12.34:5000", "198.51.100.40:25229"] as const;
/** RFC 8489 의 매직 쿠키 */
export const COOKIE = 0x2112a442;

const PUBLIC = toInt("198.51.100.40");
const PRIVATE = toInt("192.168.0.10");
/** 정해진 수와 XOR. 한 번 하면 가려지고 한 번 더 하면 돌아온다 */
export const veil = (n: number) => (n ^ COOKIE) >>> 0;
/** 본문까지 고치는 공유기: 제 바깥 주소가 보이면 안쪽 주소로 */
export const meddle = (n: number) => (n === PUBLIC ? PRIVATE : n);
export const hex = (n: number) =>
  [24, 16, 8, 0].map((s) => ((n >>> s) & 255).toString(16).padStart(2, "0")).join(" ");

export interface Packet {
  from: string;
  to: string;
  /** 답의 본문에 적힌 주소. 묻는 패킷이면 null */
  body: string | null;
}
export interface Row {
  /** 서버가 적은 네 바이트, 공유기를 지난 것, A 가 읽은 주소 */
  wrote: string;
  passed: string | null;
  read: string | null;
}
export interface AskState {
  nats: readonly string[];
  /** 0 이 A, 1 부터 NAT, 마지막이 서버 */
  at: number;
  kind: "ask" | "answer" | null;
  packet: Packet | null;
  changed: readonly (keyof Packet)[];
  /** 서버가 들여다보는 칸 */
  looks: boolean;
  /** A 가 아는 바깥 주소 */
  known: string | null;
  /** 셋째 시나리오: 그대로 적은 줄과 가려 적은 줄 */
  body: { plain: Row | null; veiled: Row | null; now: "wrote" | "passed" | "read" | null } | null;
}

export function describe(s: AskState): string {
  if (s.body) {
    const line = (name: string, r: Row | null) =>
      r ? `${name}: ${r.wrote} | ${r.passed ?? "?"} | ${r.read ?? "?"}` : "";
    return (
      [line("plain", s.body.plain), line("veiled", s.body.veiled)].filter(Boolean).join(" || ") ||
      "a router that also edits the body"
    );
  }
  const where = s.at === 0 ? "A" : s.at > s.nats.length ? "server" : `NAT ${s.at}`;
  return [
    s.packet
      ? `${s.kind} at ${where} | ${s.packet.from} -> ${s.packet.to}${s.packet.body ? ` says ${s.packet.body}` : ""}`
      : `at ${where}`,
    s.changed.length ? `changed ${s.changed.join(" and ")}` : "",
    s.known ? `A knows ${s.known}` : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<AskState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (nats: readonly string[], body: AskState["body"] = null) => {
    const frames: Frame<AskState>[] = [];
    let s: AskState = {
      nats,
      at: 0,
      kind: null,
      packet: null,
      changed: [],
      looks: false,
      known: null,
      body,
    };
    return {
      frames,
      show: (change: Partial<AskState>, ko: string, en: string) => {
        s = { ...s, changed: [], looks: false, ...change };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  };
  const ask: Packet = { from: INSIDE, to: SERVER, body: null };

  const one = run(ONE);
  one.show(
    {},
    "A 가 아는 제 주소는 192.168.0.10 뿐입니다. 집 안에서만 통하는 주소입니다.",
    "All A knows about itself is 192.168.0.10, an address that works only inside the home.",
  );
  one.show(
    { kind: "ask", packet: ask },
    "바깥 서버에 묻습니다. 출발지에는 A 가 아는 주소가 적힙니다.",
    "It asks a server outside. The source is the address A knows.",
  );
  one.show(
    { at: 1, packet: { ...ask, from: ONE[0] }, changed: ["from"] },
    "공유기가 출발지를 제 바깥 주소로 고칩니다. A 는 이 일을 보지 못합니다.",
    "The router changes the source to its own outside address. A does not see this happen.",
  );
  one.show(
    { at: 2, looks: true },
    "서버가 출발지를 읽습니다. 바깥에서 보이는 A 의 주소가 바로 이것입니다.",
    "The server reads the source. This is A's address as seen from outside.",
  );
  const told: Packet = { from: SERVER, to: ONE[0], body: ONE[0] };
  one.show(
    { kind: "answer", packet: told, changed: ["body"] },
    "서버는 본 주소를 답의 본문에 베껴 적어 보냅니다.",
    "The server copies the address it saw into the body of its answer.",
  );
  one.show(
    { at: 1, packet: { ...told, to: INSIDE }, changed: ["to"] },
    "답이 공유기를 지납니다. 헤더의 목적지는 되돌리고, 본문은 건드리지 않습니다.",
    "The answer passes the router. It puts the destination back and leaves the body alone.",
  );
  one.show(
    { at: 0, known: ONE[0] },
    "A 가 본문을 읽습니다. 바깥에서 보이는 제 주소와 포트를 알았습니다.",
    "A reads the body. Now it knows its address and port as seen from outside.",
  );

  const two = run(TWO);
  let p = ask;
  two.show(
    { kind: "ask", packet: p },
    "이번에는 집 공유기 바깥에 사업자의 NAT 가 하나 더 있습니다. A 가 묻습니다.",
    "This time the provider has a NAT of its own beyond the home router. A asks.",
  );
  p = { ...p, from: TWO[0] };
  two.show(
    { at: 1, packet: p, changed: ["from"] },
    "집 공유기가 출발지를 100.64.12.34 로 고칩니다. 사업자 망 안의 주소입니다.",
    "The home router changes the source to 100.64.12.34, an address inside the provider's network.",
  );
  p = { ...p, from: TWO[1] };
  two.show(
    { at: 2, packet: p, changed: ["from"] },
    "사업자의 NAT 가 한 번 더 고칩니다. 여러 집이 함께 쓰므로 포트도 25229 로 새로 뽑았습니다.",
    "The provider's NAT changes it again. Shared by many homes, it draws a new port too: 25229.",
  );
  p = { from: SERVER, to: TWO[1], body: TWO[1] };
  two.show(
    { at: 3, kind: "answer", packet: p, changed: ["body"] },
    "서버가 본 것은 마지막에 고친 주소뿐입니다. 그것을 답의 본문에 적습니다.",
    "All the server saw is the address written last. It puts that one into the body.",
  );
  two.show(
    { at: 0, packet: { ...p, to: INSIDE }, known: TWO[1] },
    "A 는 맨 바깥의 주소를 압니다. 가운데의 100.64.12.34 는 답에 나오지 않습니다.",
    "A learns the outermost address. The one in the middle, 100.64.12.34, is not mentioned.",
  );

  const third = run(ONE, { plain: null, veiled: null, now: null });
  third.show(
    { at: 1 },
    "어떤 공유기는 본문까지 봅니다. 제 바깥 주소가 있으면 안쪽 주소로 고쳐 버립니다.",
    "Some routers look inside the body, and turn their outside address into the inside one.",
  );
  const plain: Row = { wrote: hex(PUBLIC), passed: null, read: null };
  const spoiled: Row = { ...plain, passed: hex(meddle(PUBLIC)) };
  const useless: Row = { ...spoiled, read: dotted(meddle(PUBLIC)) };
  third.show(
    { at: 2, body: { plain, veiled: null, now: "wrote" } },
    "서버가 본 주소를 그대로 적습니다. 198.51.100.40 은 16진수로 c6 33 64 28 입니다.",
    "The server writes the address as it is. 198.51.100.40 is c6 33 64 28 in hexadecimal.",
  );
  third.show(
    { at: 1, body: { plain: spoiled, veiled: null, now: "passed" } },
    "공유기가 제 주소를 알아보고 c0 a8 00 0a 로 고칩니다. 안쪽 주소입니다.",
    "The router recognizes its own address and changes it to c0 a8 00 0a, the inside one.",
  );
  third.show(
    { at: 0, body: { plain: useless, veiled: null, now: "read" } },
    "A 는 이미 아는 주소를 들었습니다. 바깥에서 보이는 주소는 여전히 모릅니다.",
    "A is told an address it already knew. Its outside address is still a mystery.",
  );
  const veiled: Row = { wrote: hex(veil(PUBLIC)), passed: null, read: null };
  const safe: Row = { ...veiled, passed: hex(meddle(veil(PUBLIC))) };
  const found: Row = { ...safe, read: dotted(veil(meddle(veil(PUBLIC)))) };
  third.show(
    { at: 2, body: { plain: useless, veiled, now: "wrote" } },
    "그래서 서버는 정해진 수와 XOR 한 값을 적습니다. e7 21 c0 6a 가 됩니다.",
    "So the server writes the address XORed with a fixed number. It becomes e7 21 c0 6a.",
  );
  third.show(
    { at: 1, body: { plain: useless, veiled: safe, now: "passed" } },
    "공유기는 이 값이 주소인 줄 모릅니다. 그대로 지나갑니다.",
    "The router does not see an address in it. The value passes unchanged.",
  );
  third.show(
    { at: 0, body: { plain: useless, veiled: found, now: "read" } },
    "A 가 같은 수와 한 번 더 XOR 하면 198.51.100.40 이 돌아옵니다.",
    "A XORs it with the same number once more, and 198.51.100.40 comes back.",
  );

  return [
    { label: say("묻고 답하기", "Ask and be told"), frames: one.frames },
    { label: say("NAT 가 둘이면", "Two NATs"), frames: two.frames },
    { label: say("가려 적는 까닭", "Why it is veiled"), frames: third.frames },
  ];
}
