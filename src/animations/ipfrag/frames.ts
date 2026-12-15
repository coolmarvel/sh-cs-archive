// IP 조각화 장면의 엔진 (NET-012). A --MTU 1500-- R --MTU 576-- B 를 한 단계씩 돌린다.
// 조각 값은 RFC 791 의 방법대로 실제로 계산한다: 조각마다 IP 헤더 20바이트, 마지막이 아닌 조각의 데이터는 8의 배수,
// Fragment Offset 은 8바이트 단위, 원래 MF 가 켜져 있던 조각을 다시 쪼개면 모든 조각의 MF 가 켜진다.
// 자바로 치면 frames 는 상태 스냅숏의 List 이고, 단계마다 새 객체를 만들어 넣는다(불변 값).
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SCENARIOS = ["fragment", "lost", "pmtud"] as const;
export type IpFragScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<IpFragScenario, string>> = {
  ko: { fragment: "라우터가 쪼갬", lost: "조각 잃음", pmtud: "DF 와 경로 MTU" },
  en: { fragment: "Router splits", lost: "Fragment lost", pmtud: "DF and path MTU" },
};

export const IP_HEADER = 20;
export const NODES = ["A", "R", "B"] as const;
export type NodeName = (typeof NODES)[number];
/** 패킷이 있는 곳: 노드 안, 링크 위, 링크에서 사라짐 */
export type Where = "A" | "A-R" | "R" | "R-B" | "B" | "lost";

export const LINKS = { "A-R": 1500, "R-B": 576 } as const;
export const ADDR = { A: "10.0.1.10", RA: "10.0.1.1", RB: "10.0.2.1", B: "10.0.2.10" } as const;
/** B 의 다시 맞추기 시한(리눅스 net.ipv4.ipfrag_time 기본값, 초) */
export const IPFRAG_TIME = 30;

export type Proto = "ICMP" | "TCP";

export interface Icmp {
  type: 3 | 11;
  code: 1 | 4;
  /** 유형 3 코드 4 의 다음 홉 MTU (RFC 1191) */
  mtu?: number;
  /** 담긴 원래 데이터그램의 키와 담긴 바이트 수(원래 헤더 포함, 576 상한) */
  quoteKey: string;
  quoteBytes: number;
}

export interface Packet {
  /** 장면의 React key 와 stateLine 이름 */
  key: string;
  kind: "datagram" | "fragment" | "segment" | "icmp";
  proto: Proto;
  src: string;
  dst: string;
  id: number;
  ttl: number;
  df: boolean;
  mf: boolean;
  /** Fragment Offset, 8바이트 단위 */
  offset: number;
  totalLength: number;
  at: Where;
  icmp?: Icmp;
}

export interface Range {
  /** 원래 데이터그램 데이터에서의 시작 바이트 */
  from: number;
  /** 길이(바이트) */
  length: number;
}

export interface Reasm {
  id: number | null;
  have: Range[];
  /** 마지막 조각(MF 0)이 오면 알게 되는 전체 데이터 길이 */
  total: number | null;
  /** 시한이 끝나는 시각(ms) */
  deadline: number | null;
  /** "open" 모으는 중, "done" 다 맞춤, "expired" 시한이 지나 버림 */
  status: "none" | "open" | "done" | "expired";
}

export interface Counters {
  /** R 의 IpFragOKs, IpFragCreates */
  fragOKs: number;
  fragCreates: number;
  /** B 의 IpReasmReqds, IpReasmOKs, IpReasmFails, IpReasmTimeout */
  reasmReqds: number;
  reasmOKs: number;
  reasmFails: number;
  reasmTimeout: number;
}

export interface IpFragState {
  scenario: IpFragScenario;
  /** 첫 단계부터 센 시각(ms) */
  t: number;
  packets: Packet[];
  reasm: Reasm;
  /** A 가 B 로 가는 길에 대해 기억한 경로 MTU */
  pmtu: number;
  /** A 의 TCP 가 지금 쓰는 MSS (pmtud 시나리오만, 나머지는 null) */
  mss: number | null;
  /** B 의 윗계층이 받은 것 */
  delivered: string | null;
  counters: Counters;
  /** 이번 단계에 바뀐 것: 패킷 키, "reasm", "pmtu", "counters" */
  changed: string[];
}

/** 조각 데이터의 바이트 범위 */
export function dataRange(p: Packet): Range {
  return { from: p.offset * 8, length: p.totalLength - IP_HEADER };
}

/**
 * RFC 791 의 조각 나누기. 헤더 20바이트를 빼고 남은 칸을 8의 배수로 내려 조각마다 데이터를 담는다.
 * 원래 패킷의 MF 가 켜져 있으면(이미 조각) 마지막 조각도 MF 를 켠다.
 */
export function splitPacket(p: Packet, mtu: number, keyPrefix: string): Packet[] {
  if (p.df) throw new Error("DF 가 켜진 패킷은 쪼갤 수 없다");
  if (p.totalLength <= mtu) return [p];
  const per = Math.floor((mtu - IP_HEADER) / 8) * 8;
  if (per < 8) throw new Error("MTU 가 너무 작다");
  const data = p.totalLength - IP_HEADER;
  const out: Packet[] = [];
  for (let done = 0, i = 0; done < data; i++) {
    const len = Math.min(per, data - done);
    const last = done + len >= data;
    out.push({
      ...p,
      key: `${keyPrefix}${i + 1}`,
      kind: "fragment",
      offset: p.offset + done / 8,
      mf: last ? p.mf : true,
      totalLength: IP_HEADER + len,
    });
    done += len;
  }
  return out;
}

/** 받은 범위 목록에 하나를 더하고 이어 붙인다 */
export function addRange(have: readonly Range[], r: Range): Range[] {
  const all = [...have, r].sort((a, b) => a.from - b.from);
  const out: Range[] = [];
  for (const x of all) {
    const prev = out[out.length - 1];
    if (prev && x.from <= prev.from + prev.length) {
      prev.length = Math.max(prev.length, x.from + x.length - prev.from);
    } else out.push({ ...x });
  }
  return out;
}

/** 아직 오지 않은 구멍(RFC 815 의 hole) 목록. 전체 길이를 모르면 마지막 받은 바이트 뒤는 세지 않는다 */
export function holes(reasm: Reasm): Range[] {
  const end =
    reasm.total ?? (reasm.have.length ? Math.max(...reasm.have.map((r) => r.from + r.length)) : 0);
  const out: Range[] = [];
  let at = 0;
  for (const r of reasm.have) {
    if (r.from > at) out.push({ from: at, length: r.from - at });
    at = Math.max(at, r.from + r.length);
  }
  if (at < end) out.push({ from: at, length: end - at });
  return out;
}

const EMPTY_REASM: Reasm = { id: null, have: [], total: null, deadline: null, status: "none" };
const ZERO: Counters = {
  fragOKs: 0,
  fragCreates: 0,
  reasmReqds: 0,
  reasmOKs: 0,
  reasmFails: 0,
  reasmTimeout: 0,
};

// 실험에서 잡은 값을 예시로 쓴다(lab/README.md 2, 4, 5절): 1500바이트 Echo 요청의 Identification, B 와 R 이 만든 ICMP 의 Identification
const ECHO_ID = 33661;
const TIME_EXCEEDED_ID = 43912;
const FRAG_NEEDED_ID = 24459;
/** 1500바이트 = IP 헤더 20 + ICMP 머리 8 + 데이터 1472 (ping -s 1472) */
const BIG = 1500;
/** 담긴 원래 데이터그램 바이트: 576 - 20 - 8 */
const QUOTE = 576 - IP_HEADER - 8;

type Captions = Record<Locale, string>;

class Machine {
  frames: Frame<IpFragState>[] = [];
  s: IpFragState;
  constructor(
    scenario: IpFragScenario,
    private locale: Locale,
  ) {
    this.s = {
      scenario,
      t: 0,
      packets: [],
      reasm: EMPTY_REASM,
      pmtu: LINKS["A-R"],
      mss: scenario === "pmtud" ? LINKS["A-R"] - 40 : null,
      delivered: null,
      counters: ZERO,
      changed: [],
    };
  }
  push(caption: Captions, changed: string[]) {
    const s = this.s;
    this.frames.push({
      caption: caption[this.locale],
      state: {
        ...s,
        packets: s.packets.map((p) => ({ ...p, icmp: p.icmp ? { ...p.icmp } : undefined })),
        reasm: { ...s.reasm, have: s.reasm.have.map((r) => ({ ...r })) },
        counters: { ...s.counters },
        changed,
      },
    });
  }
  set(patch: Partial<IpFragState>) {
    this.s = { ...this.s, ...patch };
  }
  move(keys: string[], at: Where, ttlDrop = 0) {
    this.s = {
      ...this.s,
      packets: this.s.packets.map((p) =>
        keys.includes(p.key) ? { ...p, at, ttl: p.ttl - ttlDrop } : p,
      ),
    };
  }
  remove(keys: string[]) {
    this.s = { ...this.s, packets: this.s.packets.filter((p) => !keys.includes(p.key)) };
  }
  count(patch: Partial<Counters>) {
    const c = { ...this.s.counters };
    for (const [k, v] of Object.entries(patch) as [keyof Counters, number][]) c[k] += v;
    this.s = { ...this.s, counters: c };
  }
  /** B 가 조각 하나를 받는다 */
  receiveFragment(key: string) {
    const p = this.s.packets.find((x) => x.key === key)!;
    const r = this.s.reasm;
    const have = addRange(r.have, dataRange(p));
    const total = p.mf ? r.total : p.offset * 8 + p.totalLength - IP_HEADER;
    const deadline = r.deadline ?? this.s.t + IPFRAG_TIME * 1000;
    const complete =
      total !== null && have.length === 1 && have[0].from === 0 && have[0].length === total;
    this.count({ reasmReqds: 1, ...(complete ? { reasmOKs: 1 } : {}) });
    this.set({
      reasm: {
        id: p.id,
        have,
        total,
        deadline: complete ? null : deadline,
        status: complete ? "done" : "open",
      },
    });
    this.move([key], "B");
    return complete;
  }
}

function echo(at: Where): Packet {
  return {
    key: "dgram",
    kind: "datagram",
    proto: "ICMP",
    src: ADDR.A,
    dst: ADDR.B,
    id: ECHO_ID,
    ttl: 64,
    df: false,
    mf: false,
    offset: 0,
    totalLength: BIG,
    at,
  };
}

const L = (ko: string, en: string): Captions => ({ ko, en });

function fragmentScenario(m: Machine, lose: boolean) {
  m.set({ packets: [echo("A")] });
  m.push(
    L(
      "A 가 DF 를 끈 1500바이트 Echo 요청을 만듭니다(ping -M dont -s 1472). Identification 은 33661, 오프셋 0, MF 0 인 온전한 데이터그램입니다.",
      "A builds a 1500-byte Echo request with DF off (ping -M dont -s 1472). Identification 33661, offset 0, MF 0: a whole datagram.",
    ),
    ["dgram"],
  );
  m.move(["dgram"], "A-R");
  m.push(
    L(
      "첫 링크의 MTU 는 1500 이라 그대로 나갑니다. A 가 아는 경로 MTU 도 1500 입니다.",
      "The first link has MTU 1500, so it goes out as is. A's path MTU estimate is also 1500.",
    ),
    ["dgram"],
  );
  m.move(["dgram"], "R", 1);
  const frags = splitPacket(m.s.packets[0], LINKS["R-B"], "frag");
  m.set({ t: 1, packets: frags.map((f) => ({ ...f, at: "R" as Where })) });
  m.count({ fragOKs: 1, fragCreates: frags.length });
  m.push(
    L(
      "R 은 TTL 을 63 으로 줄이고, 다음 링크 MTU 576 에 맞춰 셋으로 쪼갭니다. 조각마다 데이터는 552, 552, 376바이트, 오프셋은 0, 69, 138 입니다. 앞의 둘만 MF 가 켜집니다.",
      "R lowers TTL to 63 and splits it in three to fit the next link's MTU 576. Data 552, 552 and 376 bytes, offsets 0, 69 and 138. Only the first two have MF.",
    ),
    [...frags.map((f) => f.key), "counters"],
  );
  m.move(
    frags.map((f) => f.key),
    "R-B",
  );
  if (lose) m.move(["frag2"], "lost");
  m.push(
    lose
      ? L(
          "세 조각이 같은 Identification 을 달고 다음 링크로 나갑니다. 가운데 조각, 곧 오프셋 69 인 조각은 가는 길에 사라집니다.",
          "The three fragments leave on the next link with the same Identification. The middle one, at offset 69, is lost on the way.",
        )
      : L(
          "세 조각이 같은 Identification 을 달고 각자 따로 다음 링크로 나갑니다. 조각도 IP 데이터그램이라 저마다 헤더가 있습니다.",
          "The three fragments leave on the next link, each on its own, with the same Identification. A fragment is an IP datagram too, with its own header.",
        ),
    frags.map((f) => f.key),
  );
  m.set({ t: 2 });
  m.receiveFragment("frag1");
  m.push(
    L(
      "B 가 첫 조각을 받습니다. MF 가 켜져 있으니 뒤가 더 있습니다. B 는 출발 주소, 도착 주소, Protocol, Identification 이 같은 조각을 모을 칸을 만들고 시한을 30초로 잡습니다.",
      "B receives the first fragment. MF is on, so more follow. B opens a queue keyed by source, destination, Protocol and Identification, with a 30-second limit.",
    ),
    ["frag1", "reasm", "counters"],
  );
  if (!lose) {
    m.receiveFragment("frag2");
    m.push(
      L(
        "둘째 조각은 오프셋 69, 곧 552바이트째부터의 데이터입니다. B 는 그 자리에 넣습니다. 아직 마지막 조각이 오지 않아 전체 길이를 모릅니다.",
        "The second fragment holds data from offset 69, byte 552. B puts it in place. The last fragment has not come yet, so the total length is still unknown.",
      ),
      ["frag2", "reasm", "counters"],
    );
    m.receiveFragment("frag3");
    m.remove(["frag1", "frag2", "frag3"]);
    m.set({ delivered: "ICMP Echo 1480" });
    m.push(
      L(
        "MF 가 꺼진 마지막 조각이 오자 전체가 138 x 8 + 376 = 1480바이트로 정해지고 구멍이 없습니다. B 는 데이터그램 하나로 맞춰 ICMP 에 넘깁니다.",
        "With the last fragment (MF off) the total is 138 x 8 + 376 = 1480 bytes and there are no holes. B rebuilds one datagram and hands it to ICMP.",
      ),
      ["reasm", "counters"],
    );
    return;
  }
  m.receiveFragment("frag3");
  m.push(
    L(
      "마지막 조각이 와서 전체가 1480바이트인 것은 알지만, 552바이트째부터 1103바이트째까지가 비어 있습니다. B 는 시한까지 기다립니다.",
      "The last fragment tells B the total is 1480 bytes, but bytes 552 to 1103 are missing. B waits until the time limit.",
    ),
    ["frag3", "reasm", "counters"],
  );
  const first = m.s.packets.find((p) => p.key === "frag1")!;
  m.remove(["frag1", "frag3", "frag2"]);
  m.set({
    t: 2 + IPFRAG_TIME * 1000,
    reasm: { ...m.s.reasm, status: "expired", deadline: null },
    packets: [
      {
        key: "icmp",
        kind: "icmp",
        proto: "ICMP",
        src: ADDR.B,
        dst: ADDR.A,
        id: TIME_EXCEEDED_ID,
        ttl: 64,
        df: false,
        mf: false,
        offset: 0,
        totalLength: 576,
        at: "B",
        icmp: { type: 11, code: 1, quoteKey: first.key, quoteBytes: QUOTE },
      },
    ],
  });
  m.count({ reasmFails: 1, reasmTimeout: 1 });
  m.push(
    L(
      "30초가 지나 B 는 받은 두 조각을 버립니다. 첫 조각을 받았으므로 그 앞부분을 담은 Time Exceeded 코드 1 을 A 에게 보냅니다. 데이터그램 1480바이트가 통째로 사라졌습니다.",
      "After 30 seconds B discards the two fragments. Since it has the first one, it sends A a Time Exceeded code 1 quoting its start. The whole 1480-byte datagram is gone.",
    ),
    ["icmp", "reasm", "counters"],
  );
  m.move(["icmp"], "R-B");
  m.push(
    L(
      "B 가 만든 오류 메시지는 576바이트에서 멈췄습니다. 그래서 576 링크를 쪼개지지 않고 지납니다. 담긴 것은 IP 헤더 20, ICMP 머리 8 뒤의 첫 조각 앞 548바이트입니다.",
      "The error message B built stops at 576 bytes, so it crosses the 576 link unsplit. After the 20-byte IP header and 8-byte ICMP header it carries the first 548 bytes of the first fragment.",
    ),
    ["icmp"],
  );
  m.move(["icmp"], "A-R", 1);
  m.set({ t: m.s.t + 1 });
  m.push(L("R 이 TTL 을 줄여 A 쪽으로 넘깁니다.", "R lowers TTL and passes it toward A."), [
    "icmp",
  ]);
  m.move(["icmp"], "A");
  m.push(
    L(
      "A 는 Time Exceeded 를 받지만 IP 는 잃은 것을 다시 보내지 않습니다. ping 은 응답이 없어 100% 손실로 끝납니다. TCP 였다면 1480바이트를 통째로 다시 보내야 합니다.",
      "A gets the Time Exceeded, but IP never resends what was lost. ping ends with 100% loss. Over TCP the whole 1480 bytes would have to be sent again.",
    ),
    ["icmp"],
  );
}

function pmtudScenario(m: Machine) {
  // TCP 연결의 Identification 은 실험(커널 6.18)처럼 1씩 늘어나는 번호다(lab/README.md 7절의 25350, 25351, ...)
  const seg = (key: string, id: number, data: number, at: Where): Packet => ({
    key,
    kind: "segment",
    proto: "TCP",
    src: ADDR.A,
    dst: ADDR.B,
    id,
    ttl: 64,
    df: true,
    mf: false,
    offset: 0,
    totalLength: IP_HEADER + 20 + data,
    at,
  });
  m.set({ packets: [seg("seg", 25350, 1460, "A")] });
  m.push(
    L(
      "A 와 B 는 연결할 때 서로 MSS 1460 을 알렸습니다. A 의 TCP 가 1460바이트를 담은 세그먼트를 만들고, 리눅스는 경로 MTU 를 찾으려고 DF 를 켭니다.",
      "A and B both announced MSS 1460 at connection setup. A's TCP builds a segment with 1460 bytes, and Linux sets DF to discover the path MTU.",
    ),
    ["seg"],
  );
  m.move(["seg"], "A-R");
  m.push(
    L(
      "IP 헤더 20 + TCP 헤더 20 + 1460 = 1500바이트라 첫 링크는 그대로 지납니다.",
      "20 IP + 20 TCP + 1460 = 1500 bytes, so it crosses the first link as is.",
    ),
    ["seg"],
  );
  m.move(["seg"], "R");
  m.set({ t: 1 });
  m.push(
    L(
      "R 의 다음 링크는 576 인데 DF 가 켜져 있어 쪼갤 수 없습니다. R 은 세그먼트를 버립니다.",
      "R's next link is 576, but DF is on, so it may not split. R drops the segment.",
    ),
    ["seg"],
  );
  m.set({
    packets: [
      {
        key: "icmp",
        kind: "icmp",
        proto: "ICMP",
        src: ADDR.RA,
        dst: ADDR.A,
        id: FRAG_NEEDED_ID,
        ttl: 64,
        df: false,
        mf: false,
        offset: 0,
        totalLength: 576,
        at: "R",
        icmp: { type: 3, code: 4, mtu: LINKS["R-B"], quoteKey: "seg", quoteBytes: QUOTE },
      },
    ],
  });
  m.push(
    L(
      "대신 유형 3 코드 4, Frag Needed 를 A 에게 보냅니다. 다음 홉 MTU 칸에 576 을 적고, 버린 세그먼트의 앞 548바이트를 담습니다.",
      "Instead it sends A a type 3 code 4, Frag Needed, with 576 in the next-hop MTU field and the first 548 bytes of the dropped segment.",
    ),
    ["icmp"],
  );
  m.move(["icmp"], "A-R");
  m.push(L("Frag Needed 가 A 쪽으로 돌아갑니다.", "The Frag Needed travels back to A."), ["icmp"]);
  m.move(["icmp"], "A");
  m.set({ t: 2 });
  m.push(
    L(
      "A 의 커널이 B 로 가는 경로 MTU 를 576 으로 기억합니다(10분 뒤 지움). TCP 는 MSS 를 576 - 40 = 536 으로 낮춥니다.",
      "A's kernel records path MTU 576 toward B (kept for 10 minutes). TCP lowers its MSS to 576 - 40 = 536.",
    ),
    ["icmp"],
  );
  m.remove(["icmp"]);
  m.set({ pmtu: LINKS["R-B"], mss: LINKS["R-B"] - 40 });
  const segs = [
    seg("seg1", 25351, 536, "A"),
    seg("seg2", 25352, 536, "A"),
    seg("seg3", 25353, 388, "A"),
  ];
  m.set({ packets: segs });
  m.push(
    L(
      "TCP 는 잃은 1460바이트를 536, 536, 388바이트 세 세그먼트로 다시 보냅니다. 셋 다 DF 가 켜진 온전한 데이터그램이고 조각이 아닙니다. 오프셋은 모두 0, MF 는 0 입니다.",
      "TCP resends the lost 1460 bytes as three segments of 536, 536 and 388 bytes. Each is a whole datagram with DF on, not a fragment: offset 0, MF 0.",
    ),
    ["seg1", "seg2", "seg3", "pmtu"],
  );
  m.move(["seg1", "seg2", "seg3"], "A-R");
  m.set({ t: 3 });
  m.push(L("세 세그먼트가 첫 링크를 지납니다.", "The three segments cross the first link."), [
    "seg1",
    "seg2",
    "seg3",
  ]);
  m.move(["seg1", "seg2", "seg3"], "R-B", 1);
  m.set({ t: 4 });
  m.push(
    L(
      "576, 576, 428바이트라 R 은 쪼개지 않고 TTL 만 줄여 넘깁니다. R 의 조각 수는 0 그대로입니다.",
      "At 576, 576 and 428 bytes, R just lowers TTL and forwards them. R's fragment count stays 0.",
    ),
    ["seg1", "seg2", "seg3"],
  );
  m.move(["seg1", "seg2", "seg3"], "B");
  m.set({ t: 5, delivered: "TCP 1460" });
  m.push(
    L(
      "B 는 다시 맞출 것 없이 세 세그먼트를 TCP 에 넘기고, TCP 가 1460바이트를 순서대로 잇습니다. 하나를 잃어도 그 하나만 다시 보내면 됩니다.",
      "B hands the three segments straight to TCP, which joins the 1460 bytes in order. Losing one would cost only that one segment.",
    ),
    ["seg1", "seg2", "seg3"],
  );
}

export function ipFragFrames(scenario: IpFragScenario, locale: Locale): Frame<IpFragState>[] {
  const m = new Machine(scenario, locale);
  if (scenario === "pmtud") pmtudScenario(m);
  else fragmentScenario(m, scenario === "lost");
  return m.frames;
}

function packetToken(p: Packet): string {
  const flags = `${p.df ? " DF" : ""}${p.mf ? " MF" : ""}`;
  const icmp = p.icmp
    ? ` icmp ${p.icmp.type}/${p.icmp.code}${p.icmp.mtu ? ` mtu ${p.icmp.mtu}` : ""}`
    : "";
  return `${p.key}@${p.at} len ${p.totalLength} id ${p.id} off ${p.offset}${flags}${icmp}`;
}

function reasmToken(r: Reasm): string {
  if (r.status === "none") return "reasm -";
  if (r.status === "done") return `reasm id ${r.id} done ${r.total}`;
  if (r.status === "expired") return `reasm id ${r.id} expired`;
  const have = r.have.map((x) => `${x.from}-${x.from + x.length - 1}`).join(",");
  return `reasm id ${r.id} have ${have} of ${r.total ?? "?"} until ${r.deadline}ms`;
}

/** 장면 SVG 의 aria-label 이자 e2e 가 읽는 한 줄 요약 */
export function stateLine(s: IpFragState): string {
  const packets = s.packets.length ? s.packets.map(packetToken).join(", ") : "no packets";
  const mss = s.mss !== null ? ` mss ${s.mss}` : "";
  const delivered = s.delivered ? `; B got ${s.delivered}` : "";
  return `t ${s.t}ms; ${packets}; ${reasmToken(s.reasm)}; A pmtu ${s.pmtu}${mss}${delivered}`;
}
