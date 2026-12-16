// DHCP 장면의 프레임 (NET-015). dhcp.ts 의 클라이언트와 서버를 실제로 돌리며 메시지 하나, 또는 상태가 바뀌는 순간마다 한 단계를 찍는다.
// 장면은 설명용으로 줄였다: 임대 3600초, 주소 두 개짜리 풀, 메시지는 걸리는 시간 없이 도착하고, 갱신 시각에 무작위 값을 더하지 않는다.
import type { Frame } from "@/lib/player/player";
import type { Locale, Localized } from "@/lib/i18n/config";
import {
  DhcpClient,
  DhcpServer,
  type ClientState,
  type HostId,
  type Lease,
  type Msg,
  type Row,
  type RowState,
} from "./dhcp";

export type DhcpScenario = "first" | "renew" | "two" | "nak";
export const SCENARIOS: readonly DhcpScenario[] = ["first", "renew", "two", "nak"];
export const SCENARIO_LABELS: Localized<Record<DhcpScenario, string>> = {
  ko: { first: "처음 받기", renew: "갱신과 재바인딩", two: "두 서버", nak: "옛 주소와 NAK" },
  en: { first: "First lease", renew: "Renew and rebind", two: "Two servers", nak: "Old address" },
};

export const SERVER_IP = { A: "192.0.2.2", B: "192.0.2.3" } as const;
export const OTHER_IP = "192.0.2.7";
export const OLD_IP = "198.51.100.23";

export interface LogEntry {
  msg: Msg;
  t: number;
}

export interface Table {
  /** 이 임대 기록을 쓰는 서버. 둘이면 기록을 나눠 쓴다 */
  owners: HostId[];
  rows: Row[];
}

export interface DhcpState {
  scenario: DhcpScenario;
  now: number;
  servers: HostId[];
  down: HostId[];
  /** 서버가 꺼졌을 때까지 오간 메시지 수. 세로줄을 그 아래부터 점선으로 그린다 */
  downAt: number | null;
  log: LogEntry[];
  /** 이번 단계에 오간 메시지 */
  current: Msg | null;
  client: { state: ClientState; ip: string | null; remembered: string | null; lease: Lease | null };
  tables: Table[];
  /** 앞 단계와 달라진 칸의 열쇠 */
  changed: string[];
}

/** 칸마다 열쇠와 값. 앞 단계와 견줘 바뀐 칸을 찾는다 */
function cells(s: DhcpState): Map<string, unknown> {
  const c = s.client;
  const out = new Map<string, unknown>([
    ["state", c.state],
    ["ip", c.ip],
    ["remembered", c.remembered],
    ["server", c.lease?.server],
    ["t1", c.lease?.t1],
    ["t2", c.lease?.t2],
    ["end", c.lease?.end],
  ]);
  for (const t of s.tables)
    for (const r of t.rows) {
      out.set(`${r.ip}.state`, r.state);
      out.set(`${r.ip}.who`, r.who);
      out.set(`${r.ip}.until`, r.until);
    }
  return out;
}

const free = (ip: string): Row => ({ ip, state: "free", who: null, until: null });

const WORDS: Localized<Record<RowState, string>> = {
  ko: { free: "비어 있음", offered: "제안함", leased: "빌려줌", declined: "쓰지 않음" },
  en: { free: "free", offered: "offered", leased: "leased", declined: "declined" },
};
export const rowWord = (s: RowState, locale: Locale) => WORDS[locale][s];

export function dhcpFrames(scenario: DhcpScenario, locale: Locale): Frame<DhcpState>[] {
  const L = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<DhcpState>[] = [];
  const log: LogEntry[] = [];
  const client = new DhcpClient();
  const poolA = [free("192.0.2.100"), free("192.0.2.101")];
  const poolB = scenario === "renew" ? poolA : [free("192.0.2.150"), free("192.0.2.151")];
  const a = new DhcpServer("A", SERVER_IP.A, poolA);
  const b = new DhcpServer("B", SERVER_IP.B, poolB);
  const servers: HostId[] = scenario === "first" || scenario === "nak" ? ["A"] : ["A", "B"];
  let now = 0;
  let downAt: number | null = null;

  const push = (caption: string, msg: Msg | null = null) => {
    if (msg) log.push({ msg, t: now });
    const tables: Table[] =
      scenario === "renew"
        ? [{ owners: ["A", "B"], rows: poolA }]
        : servers.map((id) => ({ owners: [id], rows: id === "A" ? poolA : poolB }));
    const state: DhcpState = {
      scenario,
      now,
      servers,
      down: [a, b].filter((s) => !s.up).map((s) => s.id),
      downAt,
      log: [...log],
      current: msg,
      client: {
        state: client.state,
        ip: client.ip,
        remembered: client.remembered,
        lease: client.lease ? { ...client.lease } : null,
      },
      tables: tables.map((t) => ({ owners: t.owners, rows: t.rows.map((r) => ({ ...r })) })),
      changed: [],
    };
    const prev = frames.at(-1)?.state;
    if (prev) {
      const before = cells(prev);
      state.changed = [...cells(state)].filter(([k, v]) => before.get(k) !== v).map(([k]) => k);
    }
    frames.push({ state, caption });
  };
  /** 서버가 받아 답을 만든다. 답이 없으면 null */
  const ask = (s: DhcpServer, m: Msg) => s.handle(m, now);

  if (scenario === "first") {
    push(
      L(
        "방금 켠 PC 에는 주소가 없습니다. 서버 A 는 빌려줄 주소 둘을 들고 있고, PC 는 서버가 어디 있는지도 모릅니다.",
        "A freshly started PC has no address. Server A holds two addresses to lend, and the PC does not even know where a server is.",
      ),
    );
    const d = client.discover(now);
    push(
      L(
        "PC 가 DISCOVER 를 브로드캐스트합니다. 보낸 주소는 0.0.0.0, 받는 주소는 255.255.255.255 라서 같은 망의 모두가 받습니다.",
        "The PC broadcasts DISCOVER. The source is 0.0.0.0 and the destination is 255.255.255.255, so everyone on the same network receives it.",
      ),
      d,
    );
    const o = ask(a, d)!;
    client.receive(o);
    push(
      L(
        `서버 A 가 ${o.yiaddr} 을 OFFER 로 제안합니다. 주소는 yiaddr 에 적고, 같은 xid 로 어느 요청의 답인지 알립니다.`,
        `Server A offers ${o.yiaddr} in an OFFER. The address goes in yiaddr, and the same xid tells which request it answers.`,
      ),
      o,
    );
    const r = client.select(o, now);
    push(
      L(
        "PC 가 그 주소를 쓰겠다고 REQUEST 를 보냅니다. 옵션 50 에 주소, 54 에 고른 서버를 적고 다시 브로드캐스트합니다.",
        "The PC sends a REQUEST for that address. Option 50 holds the address, 54 the chosen server, and it is broadcast again.",
      ),
      r,
    );
    const k = ask(a, r)!;
    client.receive(k);
    push(
      L(
        `서버 A 가 임대를 기록하고 ACK 를 보냅니다. ${k.options.lease}초 동안 빌려주며 T1 은 ${k.options.t1}초, T2 는 ${k.options.t2}초입니다.`,
        `Server A records the lease and sends an ACK. It lends the address for ${k.options.lease} seconds, with T1 at ${k.options.t1} and T2 at ${k.options.t2}.`,
      ),
      k,
    );
    push(
      L(
        `PC 는 쓰기 전에 ARP 로 ${k.yiaddr} 을 쓰는 기기가 있는지 묻습니다. 아무도 답하지 않으면 비어 있는 주소입니다.`,
        `Before using it, the PC asks by ARP whether any device uses ${k.yiaddr}. If nobody answers, the address is free.`,
      ),
      client.probe(),
    );
    client.bind();
    push(
      L(
        "PC 가 주소를 인터페이스에 걸고 BOUND 가 됩니다. 이제부터 이 주소로 통신하고 T1 을 기다립니다.",
        "The PC puts the address on its interface and becomes BOUND. From now on it communicates with this address and waits for T1.",
      ),
    );
    return frames;
  }

  if (scenario === "renew") {
    const o = ask(a, client.discover(now))!;
    client.receive(ask(a, client.select(o, now))!);
    client.bind();
    push(
      L(
        "PC 가 서버 A 에게서 주소를 빌려 쓰고 있습니다. 서버 A 와 B 는 임대 기록을 나눠 씁니다.",
        "The PC is using an address leased from server A. Servers A and B share their lease records.",
      ),
    );
    now = client.lease!.t1;
    const r1 = client.renew(now);
    push(
      L(
        "임대의 절반인 T1 이 되자 PC 가 서버 A 에게만 REQUEST 를 보냅니다. 주소는 ciaddr 에 있고 옵션 50 과 54 는 비웁니다.",
        "At T1, half of the lease, the PC sends a REQUEST to server A only. The address is in ciaddr, and options 50 and 54 stay empty.",
      ),
      r1,
    );
    const k1 = ask(a, r1)!;
    client.receive(k1);
    push(
      L(
        `서버 A 가 ACK 로 임대를 늘립니다. 주소는 그대로이고 끝나는 때가 ${client.lease!.end}초로 밀립니다.`,
        `Server A extends the lease with an ACK. The address stays the same and the end moves to ${client.lease!.end} seconds.`,
      ),
      k1,
    );
    now = 3000;
    a.up = false;
    downAt = log.length;
    push(
      L(
        "서버 A 가 꺼집니다. PC 는 아직 모르고, 주소도 그대로 씁니다.",
        "Server A goes down. The PC does not know yet and keeps using its address.",
      ),
    );
    now = client.lease!.t1;
    const r2 = client.renew(now);
    ask(a, r2);
    push(
      L(
        "다시 T1 이 되어 서버 A 에게 REQUEST 를 보내지만 답이 없습니다. 임대가 남아 있으므로 주소는 계속 씁니다.",
        "T1 comes again and the PC sends a REQUEST to server A, but no answer comes. The lease is still valid, so it keeps the address.",
      ),
      r2,
    );
    const tries = client.retries(now);
    now = tries.at(-1)!;
    const r3 = client.renew(now);
    ask(a, r3);
    push(
      L(
        `T2 까지 남은 시간의 절반씩, 적어도 60초를 기다리며 ${tries.length}번 더 보냅니다. 마지막인 ${now}초에도 서버 A 는 조용합니다.`,
        `It tries ${tries.length} more times, each after half of the time left until T2 but at least 60 seconds. At ${now} seconds, the last try, server A is still silent.`,
      ),
      r3,
    );
    now = client.lease!.t2;
    const r4 = client.rebind(now);
    push(
      L(
        "T2 가 되면 서버를 가리지 않습니다. 같은 REQUEST 를 브로드캐스트해 임대를 늘려 줄 다른 서버를 찾습니다.",
        "At T2 it stops caring which server answers. It broadcasts the same REQUEST to find another server that can extend the lease.",
      ),
      r4,
    );
    ask(a, r4);
    const k2 = ask(b, r4)!;
    client.receive(k2);
    push(
      L(
        `기록을 나눠 쓰는 서버 B 가 ACK 를 보냅니다. PC 는 같은 주소를 ${client.lease!.end}초까지 쓰고, 다음 갱신은 서버 B 에게 합니다.`,
        `Server B, which shares the records, sends an ACK. The PC keeps the same address until ${client.lease!.end} seconds and will renew with server B.`,
      ),
      k2,
    );
    return frames;
  }

  if (scenario === "two") {
    push(
      L(
        "한 망에 DHCP 서버가 둘 있습니다. 서로 겹치지 않는 주소를 나눠 들고, 상대의 기록은 모릅니다.",
        "One network has two DHCP servers. They hold address ranges that do not overlap, and neither knows the other's records.",
      ),
    );
    const d = client.discover(now);
    push(
      L(
        "PC 의 DISCOVER 는 브로드캐스트라 두 서버가 모두 받습니다.",
        "The PC's DISCOVER is a broadcast, so both servers receive it.",
      ),
      d,
    );
    const oa = ask(a, d)!;
    client.receive(oa);
    push(
      L(
        `서버 A 의 OFFER 가 먼저 도착합니다. 서버 A 는 ${oa.yiaddr} 을 제안해 둔 주소로 표시합니다.`,
        `The OFFER from server A arrives first. Server A marks ${oa.yiaddr} as offered.`,
      ),
      oa,
    );
    const ob = ask(b, d)!;
    client.receive(ob);
    push(
      L(
        `서버 B 도 ${ob.yiaddr} 을 제안합니다. PC 는 두 제안 가운데 하나를 고릅니다.`,
        `Server B also offers ${ob.yiaddr}. The PC picks one of the two offers.`,
      ),
      ob,
    );
    const r = client.select(oa, now);
    push(
      L(
        "PC 가 먼저 온 제안을 고릅니다. REQUEST 를 브로드캐스트하므로 서버 B 도 옵션 54 에 적힌 서버 A 를 봅니다.",
        "The PC picks the first offer. The REQUEST is broadcast, so server B also sees server A in option 54.",
      ),
      r,
    );
    ask(b, r);
    push(
      L(
        "서버 B 는 자기가 뽑히지 않은 것을 알고 제안을 거둡니다. 그 주소는 다른 PC 에게 줄 수 있습니다.",
        "Server B learns that it was not chosen and withdraws its offer. That address can now go to another PC.",
      ),
    );
    const k = ask(a, r)!;
    client.receive(k);
    push(
      L(
        "서버 A 만 ACK 를 보냅니다. 임대 기록은 서버 A 에만 생깁니다.",
        "Only server A sends an ACK. The lease record exists only on server A.",
      ),
      k,
    );
    client.bind();
    push(
      L(
        "ARP 로 확인한 뒤 주소를 걸어 BOUND 가 됩니다. T1 이 되면 서버 A 에게 갱신을 부탁합니다.",
        "After the ARP check it puts the address on and becomes BOUND. At T1 it will ask server A to renew.",
      ),
    );
    return frames;
  }

  client.remembered = OLD_IP;
  client.restart();
  push(
    L(
      `다른 망에서 쓰던 노트북을 이 망에 꽂았습니다. 노트북은 옛 주소 ${OLD_IP} 을 기억하지만 아직 걸지는 않습니다.`,
      `A laptop from another network is plugged in here. It remembers its old address ${OLD_IP} but has not put it on yet.`,
    ),
  );
  const r0 = client.reboot(now);
  push(
    L(
      "DISCOVER 를 건너뛰고 옛 주소를 써도 되는지 REQUEST 로 바로 묻습니다. 고른 서버가 없으니 옵션 54 는 비웁니다.",
      "It skips DISCOVER and asks with a REQUEST whether it may use the old address. No server was chosen, so option 54 stays empty.",
    ),
    r0,
  );
  const n = ask(a, r0)!;
  client.receive(n);
  push(
    L(
      "서버 A 는 이 망의 주소가 아니라서 NAK 로 거절합니다. NAK 는 브로드캐스트이고, 노트북은 옛 주소를 잊고 처음으로 돌아갑니다.",
      "The address does not belong to this network, so server A refuses with a NAK. The NAK is broadcast, and the laptop forgets the old address and starts over.",
    ),
    n,
  );
  const d = client.discover(now);
  push(
    L(
      "노트북이 새 xid 로 DISCOVER 를 보냅니다. 이제부터는 처음 받는 PC 와 같은 순서입니다.",
      "The laptop sends a DISCOVER with a new xid. From here the order is the same as for a first lease.",
    ),
    d,
  );
  const o = ask(a, d)!;
  client.receive(o);
  push(
    L(
      `서버 A 가 이 망의 주소 ${o.yiaddr} 을 제안합니다.`,
      `Server A offers ${o.yiaddr}, an address of this network.`,
    ),
    o,
  );
  const r = client.select(o, now);
  push(
    L(
      "이번 REQUEST 에는 옵션 54 가 있습니다. 54 가 있으면 제안을 고른 것이고, 54 없이 옵션 50 만 있으면 옛 주소를 묻는 것입니다.",
      "This REQUEST carries option 54. With 54 it picks an offer; with only option 50 it asks about an old address.",
    ),
    r,
  );
  const k = ask(a, r)!;
  client.receive(k);
  push(
    L("서버 A 가 임대를 기록하고 ACK 를 보냅니다.", "Server A records the lease and sends an ACK."),
    k,
  );
  client.bind();
  push(
    L(
      "노트북이 ARP 로 확인한 뒤 새 주소를 걸어 BOUND 가 됩니다. 다음에 켤 때는 이 주소를 기억해 묻습니다.",
      "After the ARP check the laptop puts the new address on and becomes BOUND. Next time it starts, it asks about this address.",
    ),
  );
  return frames;
}

/** 메시지를 받는 쪽: 브로드캐스트면 보낸 쪽을 뺀 모두 */
export const receivers = (m: Msg, servers: HostId[]): HostId[] =>
  m.to === "all" ? (["C", ...servers, "P"] as HostId[]).filter((h) => h !== m.from) : [m.to];

/** 장면 요약 (스크린 리더, e2e). 언어와 상관없이 같은 글자 */
export function stateLine(s: DhcpState): string {
  const m = s.current;
  const c = s.client;
  const msg = m ? `${m.kind} ${m.from}->${m.to}` : "-";
  const rows = s.tables
    .flatMap((t) =>
      t.rows
        .filter((r) => r.state !== "free")
        .map((r) => `${t.owners.join("+")} ${r.ip} ${r.state}`),
    )
    .join(", ");
  return `t=${s.now} | ${msg} | ${c.state} ${c.ip ?? "no address"} | ${rows || "no lease"}`;
}
