import { describe, expect, it } from "vitest";
import { Endpoint, flagText } from "./tcp-endpoint";

describe("TCP 연결의 한쪽 끝 (NET-001)", () => {
  it("3-way 핸드셰이크: ack 는 SYN 의 번호보다 1 크다", () => {
    const c = new Endpoint(1000);
    const s = new Endpoint(5000, "LISTEN");
    const syn = c.connect();
    const synAck = s.receive(syn)!;
    const ack = c.receive(synAck)!;
    expect([syn, synAck, ack].map((x) => [flagText(x), x.seq, x.ack])).toEqual([
      ["SYN", 1000, null],
      ["SYN+ACK", 5000, 1001],
      ["ACK", 1001, 5001],
    ]);
    expect([c.state, s.state]).toEqual(["ESTABLISHED", "SYN-RECEIVED"]);
    expect(s.receive(ack)).toBeNull();
    expect(s.state).toBe("ESTABLISHED");
  });

  it("오래된 SYN 에 대한 답에는 RST 를 보내고, 서버는 LISTEN 으로 돌아간다", () => {
    const c = new Endpoint(1000);
    const s = new Endpoint(5000, "LISTEN");
    c.connect();
    const answer = s.receive({ flags: ["SYN"], seq: 700, ack: null, len: 0 })!;
    const rst = c.receive(answer)!;
    expect([flagText(rst), rst.seq]).toEqual(["RST", 701]);
    s.receive(rst);
    expect([c.state, s.state, s.rcv]).toEqual(["SYN-SENT", "LISTEN", null]);
  });

  it("데이터는 바이트마다, FIN 은 하나, ACK 는 0개의 번호를 쓴다", () => {
    const c = Endpoint.established(1000, 5000);
    const s = Endpoint.established(5000, 1000);
    s.receive(c.send(100));
    expect([c.nxt, s.rcv]).toEqual([1101, 1101]);
    c.receive(s.send(300));
    expect([c.una, c.rcv]).toEqual([1101, 5301]);
    s.receive(c.ack());
    expect([c.nxt, s.una]).toEqual([1101, 5301]);
    expect(s.receive(c.close())!.ack).toBe(1102);
  });

  it("먼저 닫은 쪽은 TIME-WAIT, 다시 온 FIN 에는 같은 ACK 로 답한다", () => {
    const c = Endpoint.established(1100, 5300);
    const s = Endpoint.established(5300, 1100);
    c.receive(s.receive(c.close())!);
    expect([c.state, s.state]).toEqual(["FIN-WAIT-2", "CLOSE-WAIT"]);
    const fin = s.close();
    const last = c.receive(fin)!;
    expect([c.state, s.state, last.ack]).toEqual(["TIME-WAIT", "LAST-ACK", 5302]);
    expect(c.receive(fin)).toEqual(last);
    s.receive(last);
    c.expire();
    expect([c.state, s.state]).toEqual(["CLOSED", "CLOSED"]);
    // 기록을 지운 뒤에 온 FIN 은 모르는 세그먼트라 RST 다
    expect(flagText(c.receive(fin)!)).toBe("RST");
  });

  it("동시에 닫으면 둘 다 CLOSING 을 거쳐 TIME-WAIT", () => {
    const a = Endpoint.established(1, 2);
    const b = Endpoint.established(2, 1);
    const [fa, fb] = [a.close(), b.close()];
    const [ra, rb] = [a.receive(fb)!, b.receive(fa)!];
    expect([a.state, b.state]).toEqual(["CLOSING", "CLOSING"]);
    a.receive(rb);
    b.receive(ra);
    expect([a.state, b.state]).toEqual(["TIME-WAIT", "TIME-WAIT"]);
  });

  it("기록이 없는 곳에 온 세그먼트에는 RST 로 답한다", () => {
    const none = new Endpoint(0);
    const refused = none.receive({ flags: ["SYN"], seq: 1000, ack: null, len: 0 })!;
    expect([flagText(refused), refused.seq, refused.ack]).toEqual(["RST+ACK", 0, 1001]);
  });
});
