"use client";

// ss 와 netstat 읽기 (NET-013): 위는 ss 한 줄의 여섯 칸, 아래는 그 소켓이다. 소켓 안에 두 칸 Recv-Q, Send-Q 가 있다.
import { Block, Device, Say, ScenePlayer, Wire, Zone, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { COLUMNS, describe, row, scenarios, type Column } from "./frames";

export function ReadingSsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "ss 한 줄과 그 소켓" : "One line of ss and its socket"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const cell: Record<Column, { x: number; y: number; w: number }> = v.narrow
          ? {
              State: { x: 72, y: 42, w: 116 },
              "Recv-Q": { x: 200, y: 42, w: 116 },
              "Send-Q": { x: 328, y: 42, w: 116 },
              Local: { x: 104, y: 104, w: 180 },
              Peer: { x: 296, y: 104, w: 180 },
              Process: { x: 200, y: 166, w: 180 },
            }
          : {
              State: { x: 106, y: 98, w: 122 },
              "Recv-Q": { x: 221, y: 98, w: 88 },
              "Send-Q": { x: 323, y: 98, w: 88 },
              Local: { x: 480, y: 98, w: 206 },
              Peer: { x: 695, y: 98, w: 204 },
              Process: { x: 858, y: 98, w: 104 },
            };
        const sock = s.socket;
        const values = sock ? row(sock) : null;
        const listen = sock?.state === "LISTEN";
        const box = v.pick({ x: 480, y: 344, w: 372, h: 264 }, { x: 200, y: 326, w: 196, h: 216 });
        const tray = { w: v.pick(290, 164), h: v.pick(60, 44) };
        const recv: Point = { x: box.x, y: box.y + v.pick(-22, -18) };
        const send: Point = { x: box.x, y: box.y + v.pick(86, 74) };
        const app: Point = v.pick({ x: 132, y: 336 }, { x: 50, y: 316 });
        const peer: Point = v.pick({ x: 828, y: 336 }, { x: 350, y: 316 });
        const item = { w: v.pick(150, 92), h: v.pick(44, 32) };
        const inX = { left: app.x + v.pick(62, 34), right: peer.x - v.pick(62, 34) };
        const edge = { left: box.x - box.w / 2, right: box.x + box.w / 2 };
        const on = (c: Column) => s.look.includes(c);
        const rname = listen
          ? ko
            ? "Recv-Q: 기다리는 연결"
            : "Recv-Q: waiting"
          : ko
            ? "Recv-Q: 안 읽은 것"
            : "Recv-Q: unread";
        const sname = listen
          ? ko
            ? "Send-Q: 줄의 크기"
            : "Send-Q: line size"
          : ko
            ? "Send-Q: 확인 못 받은 것"
            : "Send-Q: not confirmed";
        return (
          <>
            {sock?.state === "TIME-WAIT" ? (
              <Block
                key="time-wait"
                x={box.x}
                y={box.y}
                w={box.w}
                h={box.h}
                depth={v.pick(15, 9)}
                tone="violet"
                label="TIME-WAIT"
                sub={ko ? "커널만 기억하는 소켓" : "only in the kernel"}
                mono={false}
                size={v.pick(28, 18)}
              />
            ) : sock ? (
              <Zone
                key="socket"
                x={box.x}
                y={box.y}
                w={box.w}
                h={box.h}
                label={listen ? (ko ? "듣는 소켓" : "Listening socket") : ko ? "소켓" : "Socket"}
                size={v.pick(21, 14.5)}
                on
              />
            ) : (
              <Block
                key="no-socket"
                x={box.x}
                y={box.y}
                w={box.w}
                h={box.h}
                tone="ghost"
                label={ko ? "사라짐" : "gone"}
                mono={false}
                size={v.pick(22, 16)}
              />
            )}
            {COLUMNS.map((c) => {
              const empty = values !== null && values[c] === "";
              return (
                <Block
                  key={`cell-${c}`}
                  x={cell[c].x}
                  y={cell[c].y}
                  w={cell[c].w}
                  h={v.pick(72, 50)}
                  depth={v.pick(11, 6)}
                  tone={values === null ? "ghost" : on(c) ? "focus" : empty ? "ghost" : "dark"}
                  lift={on(c)}
                  label={
                    values === null ? undefined : empty ? (ko ? "비었음" : "empty") : values[c]
                  }
                  sub={values === null ? undefined : c}
                  mono={c === "Local" || c === "Peer" || c.endsWith("Q")}
                  size={c === "Local" || c === "Peer" ? v.pick(17, 14) : v.pick(19, 15)}
                />
              );
            })}
            {sock
              ? [
                  sock.program ? (
                    <Wire
                      key="app-wire"
                      from={{ x: inX.left, y: app.y }}
                      to={{ x: edge.left, y: app.y }}
                      tone="active"
                      active={s.move === "read" || s.move === "out" || s.move === "accept"}
                    />
                  ) : null,
                  listen && s.move !== "connect" && s.move !== "accept" ? null : (
                    <Wire
                      key="peer-wire"
                      from={{ x: inX.right, y: peer.y }}
                      to={{ x: edge.right, y: peer.y }}
                      tone="active"
                      active={s.move === "in" || s.move === "ack" || s.move === "connect"}
                      broken={sock.state === "TIME-WAIT"}
                    />
                  ),
                ]
              : null}
            <Device
              key="app"
              kind="terminal"
              x={app.x}
              y={app.y}
              size={v.pick(100, 54)}
              label={sock?.program ?? (ko ? "프로그램" : "Program")}
              labelSize={v.pick(18, 13)}
              tone={on("Process") && sock?.program ? "focus" : "active"}
              dim={!sock?.program}
              lift={on("Process") && sock?.program !== null}
            />
            <Device
              key="peer"
              kind="pc"
              x={peer.x}
              y={peer.y}
              size={v.pick(94, 52)}
              label={ko ? "상대" : "Peer"}
              labelSize={v.pick(18, 13)}
              tone={s.move === "connect" || s.move === "in" ? "active" : "idle"}
              dim={!sock || (listen && s.move !== "connect" && s.move !== "accept")}
            />
            {sock && sock.state !== "TIME-WAIT"
              ? [
                  <Say
                    key="recv-name"
                    x={recv.x}
                    y={recv.y - v.pick(46, 34)}
                    text={rname}
                    size={v.pick(17, 12.5)}
                    tone={on("Recv-Q") ? "focus" : undefined}
                  />,
                  <Say
                    key="send-name"
                    x={send.x}
                    y={send.y - v.pick(46, 34)}
                    text={sname}
                    size={v.pick(17, 12.5)}
                    tone={on("Send-Q") ? "focus" : undefined}
                  />,
                  <Block key="recv" x={recv.x} y={recv.y} w={tray.w} h={tray.h} tone="ghost" />,
                  <Block key="send" x={send.x} y={send.y} w={tray.w} h={tray.h} tone="ghost" />,
                ]
              : null}
            {sock?.unread ? (
              <Block
                key="hello"
                x={recv.x}
                y={recv.y}
                w={item.w}
                h={item.h}
                depth={v.pick(8, 5)}
                tone="active"
                label={sock.unread}
                size={v.pick(20, 14.5)}
                from={peer}
                via={[{ x: edge.right, y: peer.y }, recv]}
              />
            ) : null}
            {s.move === "read" ? (
              <Block
                key="hello"
                x={app.x}
                y={app.y + v.pick(112, 74)}
                w={v.pick(120, 72)}
                h={item.h}
                depth={v.pick(8, 5)}
                tone="done"
                label="HELLO"
                size={v.pick(20, 14)}
              />
            ) : null}
            {sock?.unacked ? (
              <Block
                key="world"
                x={send.x}
                y={send.y}
                w={item.w}
                h={item.h}
                depth={v.pick(8, 5)}
                tone="teal"
                label={sock.unacked}
                size={v.pick(20, 14.5)}
                from={app}
                via={[{ x: edge.left, y: app.y }, send]}
              />
            ) : null}
            {s.move === "ack" ? (
              <Block
                key="ack"
                x={peer.x}
                y={peer.y + v.pick(112, 74)}
                w={v.pick(120, 72)}
                h={item.h}
                depth={v.pick(8, 5)}
                tone="done"
                label="ACK"
                size={v.pick(20, 14)}
              />
            ) : null}
            {listen ? (
              <Block
                key="seats"
                x={send.x}
                y={send.y}
                w={v.pick(150, 100)}
                h={item.h}
                depth={v.pick(8, 5)}
                tone={on("Send-Q") ? "focus" : "idle"}
                label={ko ? "크기 50" : "size 50"}
                mono={false}
                size={v.pick(20, 14)}
              />
            ) : null}
            {listen && sock.waiting ? (
              <Block
                key="waiting"
                x={recv.x}
                y={recv.y}
                w={v.pick(170, 104)}
                h={item.h}
                depth={v.pick(8, 5)}
                tone="active"
                label={ko ? "연결 하나" : "1 waiting"}
                mono={false}
                size={v.pick(20, 14)}
                from={peer}
                via={[{ x: edge.right, y: peer.y }, recv]}
              />
            ) : null}
            {s.move === "accept" ? (
              <Block
                key="waiting"
                x={app.x}
                y={app.y + v.pick(112, 74)}
                w={v.pick(140, 76)}
                h={item.h}
                depth={v.pick(8, 5)}
                tone="done"
                label={ko ? "연결 소켓" : v.narrow ? "socket" : "its socket"}
                mono={false}
                size={v.pick(19, 13.5)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
