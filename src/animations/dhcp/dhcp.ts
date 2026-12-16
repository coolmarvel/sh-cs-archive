// DHCP 클라이언트와 서버의 작은 모형 (NET-015). RFC 2131 의 4.3(서버가 메시지마다 하는 일)과 4.4(클라이언트 상태)를 장면에 필요한 만큼 옮겼다.
// 시간 단위는 초이고 메시지는 곧바로 도착한다. 자바로 치면 DhcpServer 는 Map<주소, 임대> 를 든 서비스 객체,
// DhcpClient 는 상태 enum 하나와 타이머 값을 든 상태 머신이다.
export const ANY = "0.0.0.0";
export const ALL = "255.255.255.255";
export const ALL_MAC = "ff:ff:ff:ff:ff:ff";
export const LEASE_SECONDS = 3600;
export const MASK = "255.255.255.0";
export const ROUTER = "192.0.2.1";
export const DNS = "192.0.2.53";

/** C 는 클라이언트, P 는 같은 망의 다른 PC */
export type HostId = "A" | "B" | "C" | "P";
export const MACS: Record<HostId, string> = {
  A: "02:00:00:00:00:02",
  B: "02:00:00:00:00:03",
  C: "02:00:00:00:00:0a",
  P: "02:00:00:00:00:0b",
};

export type Kind = "DISCOVER" | "OFFER" | "REQUEST" | "ACK" | "NAK" | "DECLINE" | "RELEASE" | "ARP";

export interface Options {
  /** 50 요청 주소 */
  requested?: string;
  /** 54 서버 식별자 */
  server?: string;
  /** 51 임대 시간, 58 T1, 59 T2 (초) */
  lease?: number;
  t1?: number;
  t2?: number;
  /** 1 마스크, 3 라우터, 6 DNS */
  mask?: string;
  router?: string;
  dns?: string;
  /** 56 메시지 */
  text?: string;
}

export interface Msg {
  kind: Kind;
  from: HostId;
  to: HostId | "all";
  src: string;
  dst: string;
  dstMac: string;
  xid: number;
  ciaddr: string;
  yiaddr: string;
  options: Options;
}

export type RowState = "free" | "offered" | "leased" | "declined";
export interface Row {
  ip: string;
  state: RowState;
  who: HostId | null;
  /** 끝나는 시각(초). 빌려준 주소에만 있다 */
  until: number | null;
}

/** T1 은 임대의 절반, T2 는 8분의 7 (RFC 2131 4.4.5 의 기본값) */
export const t1Of = (lease: number) => Math.floor(lease * 0.5);
export const t2Of = (lease: number) => Math.floor(lease * 0.875);

const net24 = (ip: string) => ip.split(".").slice(0, 3).join(".");

export class DhcpServer {
  up = true;
  /** rows 를 함께 넘기면 두 서버가 임대 기록을 나눠 쓴다 */
  constructor(
    readonly id: HostId,
    readonly ip: string,
    readonly rows: Row[],
    readonly lease = LEASE_SECONDS,
  ) {}

  private mine(who: HostId) {
    return this.rows.find((r) => r.who === who && (r.state === "offered" || r.state === "leased"));
  }

  handle(m: Msg, now: number): Msg | null {
    if (!this.up) return null;
    for (const r of this.rows)
      if (r.state === "leased" && r.until !== null && r.until <= now) this.free(r);
    switch (m.kind) {
      case "DISCOVER":
        return this.onDiscover(m);
      case "REQUEST":
        return this.onRequest(m, now);
      case "RELEASE": {
        const row = this.mine(m.from);
        if (row && row.ip === m.ciaddr && m.options.server === this.ip) this.free(row);
        return null;
      }
      case "DECLINE": {
        const row = this.rows.find((r) => r.ip === m.options.requested);
        if (row && m.options.server === this.ip) {
          this.free(row);
          row.state = "declined";
        }
        return null;
      }
      default:
        return null;
    }
  }

  private free(r: Row) {
    r.state = "free";
    r.who = null;
    r.until = null;
  }

  /** 4.3.1: 지금 임대 > 요청한 주소 > 빈 주소 차례로 고른다 */
  private onDiscover(m: Msg): Msg | null {
    const row =
      this.mine(m.from) ??
      this.rows.find((r) => r.ip === m.options.requested && r.state === "free") ??
      this.rows.find((r) => r.state === "free");
    if (!row) return null;
    if (row.state === "free") {
      row.state = "offered";
      row.who = m.from;
    }
    return this.reply("OFFER", m, row.ip);
  }

  /** 4.3.2: 서버 식별자와 ciaddr 로 어느 상태에서 온 REQUEST 인지 가린다 */
  private onRequest(m: Msg, now: number): Msg | null {
    const row = this.mine(m.from);
    if (m.options.server !== undefined) {
      // SELECTING: 고르지 않은 서버는 제안을 거둔다
      if (m.options.server !== this.ip) {
        if (row?.state === "offered") this.free(row);
        return null;
      }
      if (!row || row.ip !== m.options.requested) return this.nak(m, "address not available");
      return this.commit(row, m, now);
    }
    if (m.ciaddr === ANY) {
      // INIT-REBOOT: 망이 다르면 NAK, 기록이 없으면 침묵
      const want = m.options.requested!;
      if (net24(want) !== net24(this.ip)) return this.nak(m, "wrong network");
      if (!row) return null;
      return row.ip === want ? this.commit(row, m, now) : this.nak(m, "wrong address");
    }
    // RENEWING, REBINDING
    return row?.state === "leased" && row.ip === m.ciaddr ? this.commit(row, m, now) : null;
  }

  private commit(row: Row, m: Msg, now: number): Msg {
    row.state = "leased";
    row.until = now + this.lease;
    return this.reply("ACK", m, row.ip);
  }

  private reply(kind: "OFFER" | "ACK", m: Msg, ip: string): Msg {
    return {
      kind,
      from: this.id,
      to: m.from,
      src: `${this.ip}:67`,
      dst: `${m.ciaddr === ANY ? ip : m.ciaddr}:68`,
      dstMac: MACS[m.from],
      xid: m.xid,
      ciaddr: kind === "ACK" ? m.ciaddr : ANY,
      yiaddr: ip,
      options: {
        server: this.ip,
        lease: this.lease,
        t1: t1Of(this.lease),
        t2: t2Of(this.lease),
        mask: MASK,
        router: ROUTER,
        dns: DNS,
      },
    };
  }

  private nak(m: Msg, text: string): Msg {
    return {
      kind: "NAK",
      from: this.id,
      to: "all",
      src: `${this.ip}:67`,
      dst: `${ALL}:68`,
      dstMac: ALL_MAC,
      xid: m.xid,
      ciaddr: ANY,
      yiaddr: ANY,
      options: { server: this.ip, text },
    };
  }
}

export type ClientState =
  | "INIT"
  | "SELECTING"
  | "REQUESTING"
  | "BOUND"
  | "RENEWING"
  | "REBINDING"
  | "INIT-REBOOT"
  | "REBOOTING";

export interface Lease {
  ip: string;
  server: HostId;
  serverIp: string;
  start: number;
  t1: number;
  t2: number;
  end: number;
}

/** 한 번의 시도 뒤 다시 보내기까지: 남은 시간의 절반, 60초 아래로는 줄이지 않는다 (4.4.5) */
export const retryWait = (left: number) => Math.max(60, Math.floor(left / 2));

export class DhcpClient {
  state: ClientState = "INIT";
  /** 인터페이스에 걸린 주소 */
  ip: string | null = null;
  lease: Lease | null = null;
  /** 껐다 켠 뒤 기억하는 옛 주소 */
  remembered: string | null = null;
  private xid = 0x3d1e0a00;
  private sentAt = 0;

  private send(kind: Kind, now: number, part: Partial<Msg> = {}): Msg {
    this.sentAt = now;
    return {
      kind,
      from: "C",
      to: "all",
      src: `${this.ip ?? ANY}:68`,
      dst: `${ALL}:67`,
      dstMac: ALL_MAC,
      xid: this.xid,
      ciaddr: this.ip ?? ANY,
      yiaddr: ANY,
      options: {},
      ...part,
    };
  }

  discover(now: number): Msg {
    this.xid++;
    this.state = "SELECTING";
    return this.send("DISCOVER", now);
  }

  /** 제안 하나를 골라 모두에게 알린다 */
  select(offer: Msg, now: number): Msg {
    this.state = "REQUESTING";
    return this.send("REQUEST", now, {
      options: { requested: offer.yiaddr, server: offer.options.server },
    });
  }

  /** 껐다 켠 뒤 기억하는 주소를 다시 쓰겠다고 묻는다 */
  reboot(now: number): Msg {
    this.xid++;
    this.state = "REBOOTING";
    return this.send("REQUEST", now, { options: { requested: this.remembered! } });
  }

  /** 응답의 xid 가 다르면 버린다 */
  receive(m: Msg): boolean {
    if (m.xid !== this.xid) return false;
    if (m.kind === "ACK") {
      const o = m.options;
      this.lease = {
        ip: m.yiaddr,
        server: m.from,
        serverIp: o.server!,
        start: this.sentAt,
        t1: this.sentAt + o.t1!,
        t2: this.sentAt + o.t2!,
        end: this.sentAt + o.lease!,
      };
      if (this.ip !== null) this.state = "BOUND";
      return true;
    }
    if (m.kind === "NAK") {
      this.drop();
      this.remembered = null;
      return true;
    }
    return m.kind === "OFFER";
  }

  /** ACK 로 받은 주소를 쓰기 전에 묻는 ARP Probe: 보낸 IP 를 비운다 (RFC 5227) */
  probe(): Msg {
    return {
      ...this.send("ARP", this.sentAt),
      src: ANY,
      dst: this.lease!.ip,
      ciaddr: ANY,
    };
  }

  /** 주소를 인터페이스에 건다 */
  bind() {
    this.ip = this.lease!.ip;
    this.remembered = this.ip;
    this.state = "BOUND";
  }

  decline(now: number): Msg {
    const l = this.lease!;
    this.drop();
    return this.send("DECLINE", now, { options: { requested: l.ip, server: l.serverIp } });
  }

  renew(now: number): Msg {
    const l = this.lease!;
    if (this.state === "BOUND") this.xid++;
    this.state = "RENEWING";
    return this.send("REQUEST", now, {
      to: l.server,
      dst: `${l.serverIp}:67`,
      dstMac: MACS[l.server],
    });
  }

  rebind(now: number): Msg {
    this.state = "REBINDING";
    return this.send("REQUEST", now);
  }

  release(now: number): Msg {
    const l = this.lease!;
    this.xid++;
    const m = this.send("RELEASE", now, {
      to: l.server,
      dst: `${l.serverIp}:67`,
      dstMac: MACS[l.server],
      options: { server: l.serverIp },
    });
    this.drop();
    this.remembered = null;
    return m;
  }

  /** 만료, NAK, RELEASE, DECLINE: 주소를 지우고 INIT 로 */
  drop() {
    this.ip = null;
    this.lease = null;
    this.state = "INIT";
  }

  /** 전원을 껐다 켠다: 주소는 지워지고 기억만 남는다 */
  restart() {
    const keep = this.remembered;
    this.drop();
    this.remembered = keep;
    this.state = "INIT-REBOOT";
  }

  /** RENEWING 에서 T2 까지, REBINDING 에서 만료까지 다시 보내는 시각들 */
  retries(from: number): number[] {
    const l = this.lease!;
    const limit = this.state === "REBINDING" ? l.end : l.t2;
    const out: number[] = [];
    let t = from + retryWait(limit - from);
    while (t < limit) {
      out.push(t);
      t += retryWait(limit - t);
    }
    return out;
  }
}
