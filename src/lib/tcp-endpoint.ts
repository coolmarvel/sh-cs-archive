// TCP 연결의 한쪽 끝을 줄여 옮긴 모형 (NET-001). RFC 9293 3.10.7절의 규칙대로 번호와 상태를 바꾼다.
// SYN 과 FIN 은 번호 1개, 데이터는 바이트마다 1개, ACK 만이면 0개를 쓴다. 연결 레슨의 장면들이 함께 쓴다.
// 자바로 치면 필드 넷(state, una, nxt, rcv)을 가진 Connection 객체이고, receive 가 switch (state) 한 덩어리다.
// 뺀 것: 창, 재전송 타이머, 순서가 어긋난 조각의 보관, 2^32 에서 한 바퀴 도는 비교.

export type ConnState =
  | "CLOSED"
  | "LISTEN"
  | "SYN-SENT"
  | "SYN-RECEIVED"
  | "ESTABLISHED"
  | "FIN-WAIT-1"
  | "FIN-WAIT-2"
  | "CLOSING"
  | "TIME-WAIT"
  | "CLOSE-WAIT"
  | "LAST-ACK";

export type Flag = "SYN" | "ACK" | "FIN" | "RST";

export interface Segment {
  flags: readonly Flag[];
  seq: number;
  /** ACK 깃발이 없으면 null */
  ack: number | null;
  /** 실은 데이터 바이트 수 */
  len: number;
}

export const flagText = (s: Segment) => s.flags.join("+");

export class Endpoint {
  /** 보냈지만 아직 확인받지 못한 첫 번호, 다음에 보낼 번호, 다음에 받을 번호. 기록이 없으면 null */
  una: number | null = null;
  nxt: number | null = null;
  rcv: number | null = null;
  private passive = false;

  constructor(
    readonly iss: number,
    public state: ConnState = "CLOSED",
  ) {
    this.passive = state === "LISTEN";
  }

  /** 이미 맺어진 연결: 양쪽의 시작 번호가 확인된 다음의 모습 */
  static established(iss: number, peerIss: number): Endpoint {
    const e = new Endpoint(iss, "ESTABLISHED");
    e.una = e.nxt = iss + 1;
    e.rcv = peerIss + 1;
    return e;
  }

  /** 앱의 connect() */
  connect(): Segment {
    this.una = this.nxt = this.iss;
    this.state = "SYN-SENT";
    return this.emit(["SYN"]);
  }

  /** 앱의 write(): 데이터에는 늘 ACK 깃발과 지금의 rcv 가 실린다 */
  send(len: number): Segment {
    return this.emit(["ACK"], len);
  }

  ack(): Segment {
    return this.emit(["ACK"]);
  }

  /** 앱의 close() */
  close(): Segment {
    const fin = this.emit(["FIN", "ACK"]);
    this.state = this.state === "CLOSE-WAIT" ? "LAST-ACK" : "FIN-WAIT-1";
    return fin;
  }

  /** TIME-WAIT 의 2 MSL 이 지났다 */
  expire(): void {
    if (this.state === "TIME-WAIT") this.forget("CLOSED");
  }

  /** 기록을 잃는다: 정상 종료의 끝, RST, 갑작스러운 재부팅 */
  forget(state: "CLOSED" | "LISTEN"): void {
    this.state = state;
    this.una = this.nxt = this.rcv = null;
  }

  /** 세그먼트 하나를 받고, 바로 돌려줄 답이 있으면 돌려준다 */
  receive(s: Segment): Segment | null {
    const has = (f: Flag) => s.flags.includes(f);
    const reset: Segment =
      s.ack === null
        ? { flags: ["RST", "ACK"], seq: 0, ack: s.seq + s.len + (has("SYN") ? 1 : 0), len: 0 }
        : { flags: ["RST"], seq: s.ack, ack: null, len: 0 };
    switch (this.state) {
      case "CLOSED":
        return has("RST") ? null : reset;
      case "LISTEN":
        if (has("RST")) return null;
        if (!has("SYN")) return reset;
        this.una = this.nxt = this.iss;
        this.rcv = s.seq + 1;
        this.state = "SYN-RECEIVED";
        return this.emit(["SYN", "ACK"]);
      case "SYN-SENT":
        // 내 SYN 을 확인한 답이 아니다: 오래된 SYN 에 대한 답일 수 있다
        if (s.ack !== null && (s.ack <= this.iss || s.ack > this.nxt!))
          return has("RST") ? null : reset;
        if (has("RST")) {
          this.forget("CLOSED");
          return null;
        }
        this.rcv = s.seq + 1;
        this.una = s.ack!;
        this.state = "ESTABLISHED";
        return this.ack();
    }
    if (has("RST")) {
      this.forget(this.state === "SYN-RECEIVED" && this.passive ? "LISTEN" : "CLOSED");
      return null;
    }
    // 이미 받은 것이 다시 왔다 (예: TIME-WAIT 에 다시 온 FIN): 지금의 번호로 답한다
    if (s.seq !== this.rcv) return this.ack();
    if (s.ack !== null && s.ack > this.una!) this.una = s.ack;
    if (this.una === this.nxt) {
      if (this.state === "SYN-RECEIVED") this.state = "ESTABLISHED";
      else if (this.state === "FIN-WAIT-1") this.state = "FIN-WAIT-2";
      else if (this.state === "CLOSING") this.state = "TIME-WAIT";
      else if (this.state === "LAST-ACK") {
        this.forget("CLOSED");
        return null;
      }
    }
    this.rcv += s.len + (has("FIN") ? 1 : 0);
    if (has("FIN")) {
      if (this.state === "ESTABLISHED") this.state = "CLOSE-WAIT";
      else if (this.state === "FIN-WAIT-1") this.state = "CLOSING";
      else if (this.state === "FIN-WAIT-2") this.state = "TIME-WAIT";
    }
    return s.len > 0 || has("FIN") ? this.ack() : null;
  }

  private emit(flags: readonly Flag[], len = 0): Segment {
    const seq = this.nxt!;
    this.nxt = seq + len + (flags.includes("SYN") || flags.includes("FIN") ? 1 : 0);
    return { flags, seq, ack: flags.includes("ACK") ? this.rcv : null, len };
  }
}
