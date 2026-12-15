// TCP 와 UDP 비교 애니메이션의 프레임 생성기 (NET-003, CASE-027).
// 같은 앱 데이터 "HELLO" 를 1바이트씩 다섯 조각으로 보내고, 두 프로토콜이 같은 네트워크 사건을 겪게 한다:
// 3번째 조각은 가는 길 가운데서 사라지고(손실), 4번째는 늦어져 5번째가 먼저 도착한다(순서 바뀜).
// 작은 사건 시뮬레이션을 실제로 돌려(도착, 손실, 타이머 만료를 시각 순서로 처리) 사건이 일어난 시각마다 프레임을 남긴다.
// 자바로 치면 PriorityQueue<Event> 를 시각 순으로 꺼내며 상태를 바꾸는 시뮬레이터다.
//
// TCP: 바이트마다 순서 번호, 누적 ACK(RFC 9293 3.4), 순서가 어긋난 조각은 보관(RFC 9293 SHLD-31),
//      재전송 타이머: 보낼 때 켜고, 새 데이터를 확인하는 ACK 가 오면 다시 켜고, 다 확인되면 끈다(RFC 6298 5.1-5.3).
//      만료되면 가장 이른 미확인 조각을 다시 보내고 RTO 를 두 배로(5.4, 5.5). 중복 ACK 3개면 빠른 재전송(RFC 5681 3.2).
// UDP: 번호도 확인 응답도 없다. 도착한 순서대로 앱에 넘기고 사라진 조각은 다시 오지 않는다(RFC 768).
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Proto = "tcp" | "udp";
export const PAYLOAD = "HELLO";
/** TCP 첫 바이트의 순서 번호. 실제로는 연결을 맺을 때 정한 초기 순서 번호(ISN) 다음부터. 보기 쉽게 1 */
export const FIRST_SEQ = 1;
/** 한 방향 이동 시간(시뮬레이션 시간 단위). 왕복 시간은 8 */
export const TRAVEL = 4;
/** 첫 재전송 타이머 값. 왕복 시간(8)보다 커야 헛된 재전송이 없다 */
export const INITIAL_RTO = 10;
/** 같은 네트워크 사건: 이 순번(0부터) 조각은 처음 보낼 때 사라지고, 저 순번은 이만큼 늦는다 */
export const LOST_INDEX = 2;
export const DELAYED_INDEX = 3;
export const DELAY = 2;
/** 빠른 재전송에 필요한 중복 ACK 수 (RFC 5681 3.2) */
export const FAST_RETRANSMIT_DUPS = 3;

export type PacketKind = "data" | "ack";
interface Packet {
  id: string;
  kind: PacketKind;
  /** 데이터: 바이트 순번(0부터). ACK: ack 번호 */
  value: number;
  sendAt: number;
  arriveAt: number | null;
  lostAt: number | null;
  retransmit: boolean;
}

export interface FlyingPacket {
  id: string;
  kind: PacketKind;
  /** 데이터: 바이트 순번(0부터). ACK: ack 번호 */
  value: number;
  /** 0 = 보낸 쪽 끝, 1 = 받는 쪽 끝. ACK 는 1 에서 0 으로 간다 */
  x: number;
  lost: boolean;
  retransmit: boolean;
  /** 이번 프레임에 출발했다 */
  fresh: boolean;
}

export type ByteMark = "wait" | "sent" | "acked";
export type HoldMark = "empty" | "held" | "delivered";
export type WhatHappened =
  "start" | "flight" | "arrive" | "outOfOrder" | "dupAck" | "timeout" | "fill" | "done";

export interface TcpUdpState {
  proto: Proto;
  t: number;
  packets: FlyingPacket[];
  /** 보낸 쪽 바이트마다 상태 (UDP 는 보냄까지만) */
  sender: ByteMark[];
  /** TCP 받는 쪽 버퍼: 순번 자리마다 (보관 중 / 앱에 넘김). UDP 는 모두 empty */
  hold: HoldMark[];
  /** 앱이 읽은 글자의 순번 (읽은 순서) */
  delivered: number[];
  /** TCP: 받는 쪽이 다음에 기다리는 순서 번호 (RFC 9293 RCV.NXT) */
  rcvNext: number | null;
  /** TCP: 보낸 쪽이 받은 가장 큰 ACK 번호와 그 뒤 중복 ACK 수 */
  ackSeen: number | null;
  dupAcks: number;
  /** TCP: 재전송 타이머가 끝나는 시각과 지금 RTO */
  timerAt: number | null;
  rto: number | null;
  /** 이번 프레임에서 강조할 받는 쪽 순번(도착, 채움)과 보낸 쪽 순번(재전송) */
  focus: number[];
  what: WhatHappened;
}

const seqOf = (index: number) => FIRST_SEQ + index;

/** 같은 네트워크: 손실과 지연은 처음 보낸 데이터 조각에만. 재전송과 ACK 는 무사히 간다 */
function travel(p: Omit<Packet, "arriveAt" | "lostAt">): Packet {
  if (p.kind === "data" && !p.retransmit && p.value === LOST_INDEX)
    return { ...p, arriveAt: null, lostAt: p.sendAt + TRAVEL / 2 };
  const extra = p.kind === "data" && !p.retransmit && p.value === DELAYED_INDEX ? DELAY : 0;
  return { ...p, arriveAt: p.sendAt + TRAVEL + extra, lostAt: null };
}

/** 한 시각에 일어난 일을 반영한 상태 사진 */
interface Snapshot {
  t: number;
  what: WhatHappened;
  focus: number[];
  sender: ByteMark[];
  hold: HoldMark[];
  delivered: number[];
  rcvNext: number;
  ackSeen: number;
  dupAcks: number;
  timerAt: number | null;
  rto: number;
}

interface SimResult {
  packets: Packet[];
  snapshots: Snapshot[];
}

/** 사건 시뮬레이션. 데이터 다섯 조각은 시각 0, 1, 2, 3, 4 에 차례로 출발한다(창 안이라 확인을 기다리지 않는다) */
export function simulate(proto: Proto): SimResult {
  const n = PAYLOAD.length;
  const packets: Packet[] = [];
  const handled = new Set<string>();
  const snapshots: Snapshot[] = [];
  const sender: ByteMark[] = Array(n).fill("wait");
  const hold: HoldMark[] = Array(n).fill("empty");
  const delivered: number[] = [];
  const got = new Set<number>();
  let rcvNext = seqOf(0);
  let ackSeen = seqOf(0);
  let dupAcks = 0;
  let rto = INITIAL_RTO;
  let timerAt: number | null = null;

  const send = (p: Omit<Packet, "arriveAt" | "lostAt">) => {
    packets.push(travel(p));
    if (proto === "tcp" && p.kind === "data" && timerAt === null) timerAt = p.sendAt + rto; // 5.1
  };
  const snap = (t: number, what: WhatHappened, focus: number[] = []) =>
    snapshots.push({
      t,
      what,
      focus,
      sender: [...sender],
      hold: [...hold],
      delivered: [...delivered],
      rcvNext,
      ackSeen,
      dupAcks,
      timerAt,
      rto,
    });

  // 처음 다섯 조각 출발 시각과 그 사이 사건
  for (let i = 0; i < n; i++) {
    send({ id: `d${i}`, kind: "data", value: i, sendAt: i, retransmit: false });
    sender[i] = "sent";
  }
  // 시각 0: 앱이 쓰고 첫 조각이 떠난다 (보낸 쪽 표시는 출발 시각에 맞춰 장면이 다시 계산한다)
  snap(0, "start");
  snap(2, "flight");

  for (let guard = 0; guard < 100; guard++) {
    const next = packets
      .filter((p) => !handled.has(p.id) && (p.arriveAt !== null || p.lostAt !== null))
      .map((p) => ({ p, at: (p.arriveAt ?? p.lostAt)! }))
      .sort((a, b) => a.at - b.at || (a.p.lostAt !== null ? 1 : -1))[0];
    const timerFirst = proto === "tcp" && timerAt !== null && (!next || timerAt < next.at);
    if (timerFirst) {
      // 재전송 타이머 만료: 가장 이른 미확인 조각을 다시 보내고 RTO 를 두 배로
      const t = timerAt!;
      const index = ackSeen - FIRST_SEQ;
      rto *= 2;
      timerAt = null;
      send({ id: `r${index}`, kind: "data", value: index, sendAt: t, retransmit: true });
      snap(t, "timeout", [index]);
      continue;
    }
    if (!next) break;
    const at = next.at;
    // 같은 시각에 일어난 일은 한 프레임으로 묶는다
    const same = packets.filter(
      (p) => !handled.has(p.id) && (p.arriveAt === at || (p.arriveAt === null && p.lostAt === at)),
    );
    let what: WhatHappened = "arrive";
    const focus: number[] = [];
    for (const p of same.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "data" ? -1 : 1))) {
      handled.add(p.id);
      if (p.arriveAt === null) continue; // 손실: 이 시각 사진에 X 로만 남는다
      if (p.kind === "data") {
        focus.push(p.value);
        if (proto === "udp") {
          delivered.push(p.value);
          if (delivered.length > 1 && p.value < delivered[delivered.length - 2])
            what = "outOfOrder";
          continue;
        }
        got.add(seqOf(p.value));
        const before = rcvNext;
        while (got.has(rcvNext)) rcvNext++;
        if (rcvNext === before) {
          hold[p.value] = "held"; // 순서가 어긋난 조각은 보관 (SHLD-31)
          what = "outOfOrder";
        } else {
          for (let s = before; s < rcvNext; s++) {
            hold[s - FIRST_SEQ] = "delivered";
            delivered.push(s - FIRST_SEQ);
            if (s - FIRST_SEQ !== p.value) focus.push(s - FIRST_SEQ); // 함께 앱으로 넘어간 보관 조각
          }
          if (rcvNext - before > 1) what = "fill";
        }
        send({
          id: `a${at}-${p.value}`,
          kind: "ack",
          value: rcvNext,
          sendAt: at,
          retransmit: false,
        });
      } else {
        if (p.value > ackSeen) {
          for (let s = ackSeen; s < p.value; s++) sender[s - FIRST_SEQ] = "acked";
          ackSeen = p.value;
          dupAcks = 0;
          timerAt = ackSeen < seqOf(n) ? at + rto : null; // 5.3, 5.2
          if (ackSeen === seqOf(n)) what = "done";
        } else {
          dupAcks += 1;
          if (what === "arrive") what = "dupAck";
        }
      }
    }
    snap(at, what, focus);
  }
  return { packets, snapshots };
}

/** 시각 t 에 길 위에 있는 조각 */
function flyingAt(packets: Packet[], t: number): FlyingPacket[] {
  const out: FlyingPacket[] = [];
  for (const p of packets) {
    if (p.sendAt > t) continue;
    if (p.lostAt !== null) {
      if (t > p.lostAt) continue;
      const x = (t - p.sendAt) / TRAVEL;
      out.push({ ...pick(p), x, lost: t === p.lostAt, fresh: t === p.sendAt });
      continue;
    }
    if (p.arriveAt! <= t) continue;
    const progress = (t - p.sendAt) / (p.arriveAt! - p.sendAt);
    out.push({
      ...pick(p),
      x: p.kind === "data" ? progress : 1 - progress,
      lost: false,
      fresh: t === p.sendAt,
    });
  }
  return out;
}

function pick(p: Packet) {
  return { id: p.id, kind: p.kind, value: p.value, retransmit: p.retransmit };
}

const L = (i: number) => PAYLOAD[i];
/** 숫자 뒤 목적격 조사: 받침 있는 숫자(0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔)는 을, 아니면 를 */
const eul = (n: number) => (/[013678]$/.test(String(n)) ? "을" : "를");

const TEXT = {
  ko: {
    start: (p: Proto) =>
      p === "tcp"
        ? "자바 앱이 소켓 출력 스트림에 HELLO 를 쓴다. TCP 는 바이트마다 순서 번호를 붙여(H=1 ... O=5) 조각으로 보낸다. 첫 조각과 함께 재전송 타이머가 켜진다(RTO 10)"
        : "자바 앱이 HELLO 를 한 글자씩 DatagramPacket 다섯 개로 보낸다. UDP 헤더에는 순서 번호도 확인 응답 번호도 없다",
    flight: (p: Proto) =>
      p === "tcp"
        ? "보낸 쪽은 확인을 기다리지 않고 받는 쪽 창(Window)이 허락하는 만큼 이어서 보낸다"
        : "데이터그램은 하나하나 따로 길을 간다. 보낸 쪽은 보내고 나면 끝이다",
    arrive: (p: Proto, s: Snapshot, lost: boolean) => {
      const got = s.focus.map(L).join(", ");
      const parts = [
        got
          ? p === "tcp"
            ? `${got} 도착: 기다리던 번호라 앱에 넘기고 ACK ${s.rcvNext}(다음에 기다리는 번호)를 보낸다`
            : s.focus.some((i) => i > Math.min(...missing(s)))
              ? `${got} 도착: 앞 조각 L 보다 먼저 왔지만 UDP 는 번호가 없어 모른다. 앱에 바로 넘긴다`
              : `${got} 도착: 앱에 바로 넘긴다`
          : "",
        lost ? "3번째 조각 L 이 가는 길에 사라졌다(손실)" : "",
      ];
      return parts.filter(Boolean).join(". ");
    },
    ackOnly: (s: Snapshot) =>
      `보낸 쪽이 ACK ${s.ackSeen} ${eul(s.ackSeen!)} 받았다: ${s.ackSeen - FIRST_SEQ}번까지 확인. 새 데이터가 확인되어 타이머를 다시 켠다(t=${s.timerAt} 에 끝남)`,
    outOfOrder: (p: Proto, s: Snapshot) =>
      p === "tcp"
        ? `${s.focus.map((i) => `${L(i)}(${seqOf(i)})`).join(", ")} 도착: 기다리는 번호는 ${s.rcvNext} 인데 앞질러 왔다. 버퍼에 보관하고 ACK ${s.rcvNext} ${eul(s.rcvNext)} 다시 보낸다(중복 ACK)`
        : `${s.focus.map(L).join(", ")} 도착: 순서가 뒤바뀌었지만 UDP 는 모른다. 온 순서대로 앱에 넘긴다`,
    dupAck: (s: Snapshot) =>
      s.dupAcks >= FAST_RETRANSMIT_DUPS
        ? `중복 ACK ${s.dupAcks}개: 빠른 재전송 조건이다`
        : `중복 ACK ${s.ackSeen} ${eul(s.ackSeen!)} 받았다(${s.dupAcks}개째). 빠른 재전송에는 ${FAST_RETRANSMIT_DUPS}개가 필요해 타이머를 기다린다`,
    timeout: (s: Snapshot) =>
      `재전송 타이머 만료(t=${s.t}): 가장 이른 미확인 조각 ${L(s.focus[0])}(${seqOf(s.focus[0])}) ${eul(seqOf(s.focus[0]))} 다시 보낸다. RTO 는 두 배인 ${s.rto}`,
    fill: (s: Snapshot) =>
      `다시 보낸 ${L(s.focus[0])}(${seqOf(s.focus[0])}) 도착: 빈자리가 채워져 보관하던 조각까지 이어진다. 앱에 L, L, O 를 차례로 넘기고 ACK ${s.rcvNext}`,
    done: (p: Proto, s: Snapshot) =>
      p === "tcp"
        ? `ACK ${s.ackSeen} 도착: 다섯 바이트 모두 확인, 타이머를 끈다. 앱이 읽은 글자 HELLO (보낸 순서 그대로)`
        : `끝. 앱이 받은 글자는 ${s.delivered.map(L).join(", ")}: L 하나는 사라지고 O 와 L 은 뒤바뀌었다. 보낸 쪽은 손실을 모른다(확인 응답이 없다)`,
  },
  en: {
    start: (p: Proto) =>
      p === "tcp"
        ? "The Java app writes HELLO to the socket's output stream. TCP numbers every byte (H=1 ... O=5) and sends it in segments. The retransmission timer starts with the first segment (RTO 10)"
        : "The Java app sends HELLO as five DatagramPackets, one letter each. A UDP header has no sequence number and no acknowledgment number",
    flight: (p: Proto) =>
      p === "tcp"
        ? "The sender keeps sending without waiting for acknowledgments, as far as the receiver's window allows"
        : "Each datagram travels on its own. Once sent, the sender is done with it",
    arrive: (p: Proto, s: Snapshot, lost: boolean) => {
      const got = s.focus.map(L).join(", ");
      const parts = [
        got
          ? p === "tcp"
            ? `${got} arrives: it is the expected number, so it goes to the app and ACK ${s.rcvNext} (the next expected number) is sent`
            : s.focus.some((i) => i > Math.min(...missing(s)))
              ? `${got} arrives before the earlier L, but UDP has no numbers and cannot tell. It goes to the app at once`
              : `${got} arrives: handed to the app at once`
          : "",
        lost ? "The third piece, L, was lost on the way" : "",
      ];
      return parts.filter(Boolean).join(". ");
    },
    ackOnly: (s: Snapshot) =>
      `The sender receives ACK ${s.ackSeen}: bytes up to ${s.ackSeen - FIRST_SEQ} are confirmed. New data was acknowledged, so the timer restarts (expires at t=${s.timerAt})`,
    outOfOrder: (p: Proto, s: Snapshot) =>
      p === "tcp"
        ? `${s.focus.map((i) => `${L(i)} (${seqOf(i)})`).join(", ")} arrives: the expected number is ${s.rcvNext}, so it came early. It is held in the buffer and ACK ${s.rcvNext} is sent again (a duplicate ACK)`
        : `${s.focus.map(L).join(", ")} arrives: the order is swapped but UDP does not know. It goes to the app in arrival order`,
    dupAck: (s: Snapshot) =>
      s.dupAcks >= FAST_RETRANSMIT_DUPS
        ? `${s.dupAcks} duplicate ACKs: fast retransmit applies`
        : `Duplicate ACK ${s.ackSeen} received (number ${s.dupAcks}). Fast retransmit needs ${FAST_RETRANSMIT_DUPS}, so the sender waits for the timer`,
    timeout: (s: Snapshot) =>
      `Retransmission timer expires (t=${s.t}): the earliest unacknowledged segment ${L(s.focus[0])} (${seqOf(s.focus[0])}) is sent again. RTO doubles to ${s.rto}`,
    fill: (s: Snapshot) =>
      `The resent ${L(s.focus[0])} (${seqOf(s.focus[0])}) arrives: the gap is filled and joins the held segments. L, L, O go to the app in order, then ACK ${s.rcvNext}`,
    done: (p: Proto, s: Snapshot) =>
      p === "tcp"
        ? `ACK ${s.ackSeen} arrives: all five bytes are confirmed and the timer stops. The app read HELLO, in the order it was sent`
        : `Done. The app received ${s.delivered.map(L).join(", ")}: one L is gone and O and L are swapped. The sender never learns about the loss (there are no acknowledgments)`,
  },
} as const;

/** 아직 앱에 가지 않은 순번 */
function missing(s: Snapshot): number[] {
  const left = [...PAYLOAD].map((_, i) => i).filter((i) => !s.delivered.includes(i));
  return left.length ? left : [PAYLOAD.length];
}

function caption(
  proto: Proto,
  s: Snapshot,
  prev: Snapshot | null,
  lostNow: boolean,
  locale: Locale,
): string {
  const t = TEXT[locale];
  switch (s.what) {
    case "start":
      return t.start(proto);
    case "flight":
      return t.flight(proto);
    case "outOfOrder": {
      const base = t.outOfOrder(proto, s);
      const acked = proto === "tcp" && prev && s.ackSeen > prev.ackSeen ? `. ${t.ackOnly(s)}` : "";
      return base + acked;
    }
    case "dupAck":
      return t.dupAck(s);
    case "timeout":
      return t.timeout(s);
    case "fill":
      return t.fill(s);
    case "done":
      return t.done(proto, s);
    case "arrive":
    default: {
      if (s.focus.length === 0 && proto === "tcp" && prev && s.ackSeen > prev.ackSeen)
        return t.ackOnly(s);
      return t.arrive(proto, s, lostNow);
    }
  }
}

export function tcpUdpFrames(proto: Proto, locale: Locale): Frame<TcpUdpState>[] {
  const { packets, snapshots } = simulate(proto);
  const frames: Frame<TcpUdpState>[] = [];
  snapshots.forEach((s, k) => {
    const flying = flyingAt(packets, s.t);
    const lostNow = flying.some((p) => p.lost);
    // 보낸 쪽 표시: 아직 출발하지 않은 조각은 대기
    const sender = s.sender.map((m, i) =>
      packets.find((p) => p.id === `d${i}`)!.sendAt > s.t ? "wait" : m,
    );
    const last = k === snapshots.length - 1;
    const what: WhatHappened = last && proto === "udp" ? "done" : s.what;
    frames.push({
      state: {
        proto,
        t: s.t,
        packets: flying,
        sender,
        hold: proto === "tcp" ? s.hold : s.hold.map(() => "empty"),
        delivered: s.delivered,
        rcvNext: proto === "tcp" ? s.rcvNext : null,
        ackSeen: proto === "tcp" ? s.ackSeen : null,
        dupAcks: proto === "tcp" ? s.dupAcks : 0,
        timerAt: proto === "tcp" ? s.timerAt : null,
        rto: proto === "tcp" ? s.rto : null,
        focus: s.focus,
        what,
      },
      caption: caption(proto, { ...s, what }, k > 0 ? snapshots[k - 1] : null, lostNow, locale),
    });
  });
  return frames;
}
