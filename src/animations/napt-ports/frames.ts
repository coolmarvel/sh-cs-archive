// NAPT: 같은 포트를 쓴 두 PC (NET-008). 공유기는 바깥 포트 하나를 안쪽 끝점 하나에만 준다.
// 표는 Map 하나다: 바깥 포트 -> 누구의 것인가. 될 수 있으면 포트를 그대로 쓰고, 이미 있으면 다른 번호를 고른다.
// 어느 번호를 고르는지는 정해져 있지 않으므로 실험에서 리눅스가 준 3732 를 쓴다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type PcId = "A" | "B";
/** 패킷의 자리: PC 앞, 표의 안쪽 칸, 표의 바깥쪽 칸, 서버 앞 */
export type Place = "pc" | "inner" | "outer" | "server";

export const PC_IP: Record<PcId, string> = { A: "192.168.0.10", B: "192.168.0.20" };
export const ROUTER_IP = "198.51.100.40";
/** 겹칠 때 고르는 바깥 포트 (실험에서 본 값) */
const PICKS = [3732];

export class PortTable {
  private readonly owner = new Map<number, PcId>();
  private readonly picks = [...PICKS];

  taken(port: number): boolean {
    return this.owner.has(port);
  }
  /** 바깥 포트를 정해 적는다 */
  assign(pc: PcId, port: number): number {
    const outside = this.taken(port) ? this.picks.shift()! : port;
    this.owner.set(outside, pc);
    return outside;
  }
  find(port: number): PcId | undefined {
    return this.owner.get(port);
  }
}

export interface NaptState {
  /** 표의 줄: 안쪽 포트와 바깥 포트 */
  rows: Partial<Record<PcId, { inside: number; outside: number }>>;
  packets: Partial<Record<PcId, { at: Place; port: number; reply: boolean }>>;
  /** 이번 단계의 주인공 */
  hero: PcId | null;
  /** 같은 바깥 포트를 주려다 겹쳤나 */
  clash: boolean;
}

export function describe(s: NaptState): string {
  const rows = (["A", "B"] as const)
    .flatMap((id) => (s.rows[id] ? `${id} ${s.rows[id].inside} = ${s.rows[id].outside}` : []))
    .join(", ");
  const packets = (["A", "B"] as const)
    .flatMap((id) => (s.packets[id] ? `${id} ${s.packets[id].port} at ${s.packets[id].at}` : []))
    .join(", ");
  return `table ${rows || "empty"} | packets ${packets || "none"}${s.clash ? " clash" : ""}`;
}

export function scenarios(locale: Locale): Scenario<NaptState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const table = new PortTable();
  const frames: Frame<NaptState>[] = [];
  let s: NaptState = { rows: {}, packets: {}, hero: null, clash: false };
  const push = (next: Partial<NaptState>, ko: string, en: string) => {
    s = { ...s, clash: false, ...next };
    frames.push({ state: s, caption: say(ko, en) });
  };
  const move = (id: PcId, at: Place, port: number, reply = false) => ({
    hero: id,
    packets: { ...s.packets, [id]: { at, port, reply } },
  });

  push(
    {},
    "두 PC 가 같은 서버에 접속합니다. 공유기의 공인 주소는 하나뿐입니다.",
    "Two PCs connect to the same server through a router with one public address.",
  );
  push(
    move("A", "inner", 50000),
    "A 의 패킷이 공유기에 옵니다. 출발 포트는 50000 입니다.",
    "A's packet reaches the router. Its source port is 50000.",
  );
  const a = table.assign("A", 50000);
  push(
    { ...move("A", "outer", a), rows: { A: { inside: 50000, outside: a } } },
    "바깥 포트 50000 이 비어 있어 그대로 씁니다.",
    "Outside port 50000 is free, so the router keeps the number.",
  );
  push(move("A", "server", a), "A 의 패킷이 서버로 갑니다.", "A's packet goes on to the server.");
  push(
    move("B", "inner", 50000),
    "B 의 패킷이 옵니다. 하필 출발 포트가 똑같이 50000 입니다.",
    "B's packet arrives. Its source port happens to be 50000 as well.",
  );
  push(
    { ...move("B", "outer", 50000), clash: table.taken(50000) },
    "바깥 50000 을 또 주면 답장이 누구의 것인지 알 수 없습니다.",
    "If B got 50000 too, nobody could tell whose reply is whose.",
  );
  const b = table.assign("B", 50000);
  push(
    { ...move("B", "outer", b), rows: { ...s.rows, B: { inside: 50000, outside: b } } },
    `그래서 B 에게는 비어 있는 다른 포트를 줍니다. 이번에는 ${b} 입니다.`,
    `So the router picks another free port for B. This time it happens to be ${b}.`,
  );
  push(
    move("B", "server", b),
    "서버에는 주소가 같고 포트가 다른 두 연결로 보입니다.",
    "The server sees two connections: same address, different ports.",
  );
  if (table.find(b) !== "B" || table.find(a) !== "A") throw new Error("표의 주인이 다르다");
  push(
    move("B", "outer", b, true),
    `${b} 로 답장이 옵니다. 표를 보니 B 의 것입니다.`,
    `A reply comes to ${b}. The table says it belongs to B.`,
  );
  push(
    move("B", "pc", 50000, true),
    "포트를 50000 으로 되돌려 B 에게 전합니다.",
    "The router turns the port back into 50000 and hands it to B.",
  );
  push(
    move("A", "pc", 50000, true),
    "50000 으로 온 답장은 A 에게 갑니다. 섞이지 않습니다.",
    "The reply to 50000 goes to A. The two never get mixed up.",
  );
  return [{ label: say("같은 포트", "Same port"), frames }];
}
