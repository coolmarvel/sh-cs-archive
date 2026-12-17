// NAT 한 왕복 (NET-008). 패킷 하나가 나갔다가 답장으로 돌아오는 동안 공유기가 표에 적고, 바꾸고, 찾고, 되돌린다.
// 표는 Map 하나다: 나갈 때 적은 줄을 돌아올 때 같은 열쇠로 찾는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const ADDR = {
  pc: "192.168.0.10:50000",
  router: "198.51.100.40:50000",
  server: "203.0.113.80:443",
} as const;

export type Place = "pc" | "router" | "server";

export interface NatState {
  at: Place;
  /** 나가는 요청인가 돌아오는 답장인가 */
  kind: "request" | "reply";
  src: string;
  dst: string;
  /** 이번 단계에 공유기가 바꾼 칸 */
  changed: "src" | "dst" | null;
  /** 표에 적힌 줄 (안쪽, 바깥쪽) */
  row: { inside: string; outside: string } | null;
  /** 이번 단계에 표에서 하는 일 */
  table: "write" | "find" | null;
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: NatState): string {
  return `${s.kind} at ${s.at} | ${s.src} -> ${s.dst} | table ${s.row ? `${s.row.inside} = ${s.row.outside}` : "empty"}`;
}

export function scenarios(locale: Locale): Scenario<NatState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const table = new Map<string, string>();
  const frames: Frame<NatState>[] = [];
  let s: NatState = {
    at: "pc",
    kind: "request",
    src: ADDR.pc,
    dst: ADDR.server,
    changed: null,
    row: null,
    table: null,
  };
  const push = (next: Partial<NatState>, ko: string, en: string) => {
    s = { ...s, changed: null, table: null, ...next };
    frames.push({ state: s, caption: say(ko, en) });
  };

  push(
    {},
    "PC 가 서버에 보낼 패킷을 만듭니다. 출발지는 사설 주소입니다.",
    "The PC makes a packet for the server. Its source is a private address.",
  );
  push(
    { at: "router" },
    "패킷이 공유기에 닿습니다. 인터넷으로 나가는 길목입니다.",
    "The packet reaches the router, the gate to the Internet.",
  );
  table.set(ADDR.router, s.src);
  const row = { inside: table.get(ADDR.router)!, outside: ADDR.router };
  push(
    { row, table: "write" },
    "공유기가 누구의 패킷인지 표에 한 줄 적습니다.",
    "The router writes one line in its table: whose packet this is.",
  );
  push(
    { src: ADDR.router, changed: "src" },
    "출발지를 공유기의 공인 주소로 바꿉니다. 포트와 도착지는 그대로 둡니다.",
    "It replaces the source address with its own public one. The port and the destination stay.",
  );
  push(
    { at: "server" },
    "서버에는 공유기가 보낸 것처럼 보입니다.",
    "To the server it looks like the router sent it.",
  );
  push(
    { kind: "reply", src: ADDR.server, dst: ADDR.router },
    "서버는 받은 출발지로 답장을 씁니다. 공유기의 주소입니다.",
    "The server answers to the source it saw: the router's address.",
  );
  push({ at: "router" }, "답장이 공유기로 돌아옵니다.", "The reply comes back to the router.");
  const inside = table.get(s.dst)!;
  push(
    { table: "find" },
    "표에서 이 주소의 줄을 찾습니다. PC 의 것입니다.",
    "The router finds the line for this address. It belongs to the PC.",
  );
  push(
    { dst: inside, changed: "dst" },
    "목적지를 PC 의 사설 주소로 되돌립니다.",
    "It puts the PC's private address back as the destination.",
  );
  push(
    { at: "pc" },
    "답장이 PC 에 도착합니다. PC 는 주소가 바뀐 것을 모릅니다.",
    "The reply reaches the PC, which never notices the change.",
  );
  push(
    { table: "find" },
    "표의 줄은 남습니다. 같은 연결의 다음 패킷도 이 줄로 오갑니다.",
    "The line stays in the table. The next packets of this connection use it too.",
  );
  return [{ label: say("NAT 한 왕복", "One round trip"), frames }];
}
