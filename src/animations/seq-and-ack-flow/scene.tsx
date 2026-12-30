"use client";

// seq 와 ack 따라가기 (NET-001): 위아래로 번호 띠 둘. 위는 클라이언트가, 아래는 서버가 쓴 번호다. 봉투는 두 띠 사이를 건너간다.
import { Block, Card, Device, SEAT, Shelf, Wire, scene } from "@/components/stage";
import { describe, scenarios, type Piece } from "./frames";

export default scene(
  { ko: "방향마다 따로 세는 번호", en: "Each direction counts its own numbers" },
  { scenarios, describe },
  (s, v, ko) => {
    const y = { client: v.pick(100, 68), server: v.pick(416, 366) };
    const left = v.pick(236, 98);
    const h = v.pick(72, 50);
    const gap = v.pick(7, 4);
    const widths = {
      client: { SYN: v.pick(84, 48), data: v.pick(230, 124), FIN: v.pick(84, 48) },
      server: { SYN: v.pick(84, 48), data: v.pick(440, 164), FIN: v.pick(84, 48) },
    };
    const l = s.letter;
    const mid = { x: v.pick(545, 235), y: (y.client + y.server) / 2 };
    const start = l ? { x: mid.x, y: y[l.from] + (l.from === "client" ? 1 : -1) * h } : mid;
    const size = v.pick(19, 15);
    // 편지가 서버에 닿는 높이. 데이터가 놓인 뒤에는 그 조각의 위, 그 전에는 받침이다
    const dock = s.server.some((p) => p.kind === "data")
      ? y.server - h / 2
      : y.server + h / 2 + SEAT;
    const titles = {
      request: ko ? "요청" : "Request",
      response: ko ? "응답" : "Response",
      ack: ko ? "ACK 만" : "ACK only",
      fin: "FIN",
    };
    const tape = (who: "client" | "server", list: Piece[]) => {
      let x = left;
      return list.map((p) => {
        const w = widths[who][p.kind];
        const cx = x + w / 2;
        x += w + gap;
        const fresh = l?.from === who && l.len + (p.kind === "FIN" ? 1 : 0) > 0 && p.from >= l.seq;
        return (
          <Block
            key={`${who}-${p.kind}`}
            x={cx}
            y={y[who]}
            w={w}
            h={h}
            tone={p.acked ? "done" : who === "client" ? "violet" : "teal"}
            label={p.kind === "data" ? `${p.from} ~ ${p.to}` : String(p.from)}
            sub={
              p.kind === "data"
                ? ko
                  ? `${p.to - p.from + 1}바이트`
                  : `${p.to - p.from + 1} bytes`
                : p.kind
            }
            size={v.pick(24, 15)}
            lift={fresh}
            from={{ x: cx - w / 2, y: y[who] }}
            after={p.acked && l?.from !== who ? 1.6 : 0}
          />
        );
      });
    };
    return (
      <>
        {(["client", "server"] as const).map((who) => (
          <Device
            key={who}
            kind={who === "client" ? "pc" : "server"}
            x={v.pick(124, 46)}
            y={y[who] + v.pick(-4, -6)}
            size={v.pick(104, 56)}
            label={who === "client" ? (ko ? "클라이언트" : "Client") : ko ? "서버" : "Server"}
            labelSize={v.pick(19, 13)}
            tone={l?.from === who ? "active" : "idle"}
          />
        ))}
        {(["client", "server"] as const).map((who) => (
          <Shelf
            key={`${who}-shelf`}
            x={left + v.pick(331, 138)}
            y={y[who] + h / 2 + SEAT}
            w={v.pick(662, 276)}
          />
        ))}
        {tape("client", s.client)}
        {tape("server", s.server)}
        {l ? (
          <Wire
            key={`way-${s.count}`}
            from={{
              x: mid.x,
              y: l.from === "client" ? y.client + h / 2 + SEAT : dock,
            }}
            to={{
              x: mid.x,
              y: l.from === "client" ? dock : y.client + h / 2 + SEAT,
            }}
            tone={l.from === "client" ? "violet" : "teal"}
            active
            arrow
          />
        ) : null}
        {l ? (
          <Card
            key={`letter-${s.count}`}
            x={mid.x}
            y={mid.y}
            w={v.pick(270, 186)}
            size={size}
            tone="active"
            lift
            from={start}
            title={titles[l.kind]}
            rows={[
              {
                name: "seq",
                value: String(l.seq),
                tone: s.look === "seq" ? "focus" : undefined,
              },
              {
                name: "ack",
                value: String(l.ack),
                tone: s.look === "ack" ? "focus" : undefined,
              },
              {
                name: ko ? "데이터" : "data",
                value:
                  l.len === 0 ? (ko ? "없음" : "none") : ko ? `${l.len}바이트` : `${l.len} bytes`,
                mono: false,
              },
            ]}
          />
        ) : null}
      </>
    );
  },
);
