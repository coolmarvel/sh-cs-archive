"use client";

// 연결을 가르는 네 값 (NET-013): 왼쪽 큰 상자가 모든 소켓이 함께 쓰는 값, 오른쪽 줄마다 소켓 하나다.
// 조각의 네 칸은 줄의 칸과 세로로 줄을 맞춰 내려오고, 맞지 않는 줄은 흐려진다.
import { Block, Say, ScenePlayer, spread } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { PC1, SERVER, describe, scenarios, type Sock } from "./frames";

export function ConnectionTupleScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const NAME = (k: Sock) =>
    k.peer ? (ko ? `소켓 ${k.id}` : `Socket ${k.id}`) : ko ? "듣는 소켓" : "Listening";
  return (
    <ScenePlayer
      title={ko ? "네 값이 모두 같아야 같은 연결" : "The same connection only if all four match"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const col = v.pick(
          { dst: 170, addr: 418, port: 600, sock: 796 },
          { dst: 64, addr: 173, port: 260, sock: 341 },
        );
        const w = v.pick(
          { dst: 220, addr: 220, port: 116, sock: 220 },
          { dst: 104, addr: 100, port: 60, sock: 90 },
        );
        const segY = v.pick(82, 44);
        const headY = v.pick(144, 92);
        const rowH = v.pick(56, 48);
        const pitch = s.socks.length > 4 ? v.pick(70, 64) : v.pick(86, 78);
        const rowsY = v.pick(336, 280);
        const rowY = (i: number) => spread(rowsY, s.socks.length, pitch, i);
        const blockH = (s.socks.length - 1) * pitch + rowH;
        const seg = s.segment;
        const out = (k: Sock) =>
          s.got !== null ? s.got !== k.id : s.left !== null && !s.left.includes(k.id);
        const hit = (k: Sock, part: "addr" | "port") => {
          if (!seg || !k.peer || !s.compared || s.compared === "dst") return false;
          if (part === "addr") return k.peer.addr === seg.from.addr;
          return s.compared === "port" && k.peer.port === seg.from.port;
        };
        const heads = [
          { key: "dst", x: col.dst, text: ko ? "서버 쪽" : "Server side" },
          {
            key: "addr",
            x: col.addr,
            text: ko ? "상대 주소" : v.narrow ? "Peer addr." : "Peer address",
          },
          { key: "port", x: col.port, text: ko ? "상대 포트" : "Peer port" },
          { key: "sock", x: col.sock, text: ko ? "소켓" : "Socket" },
        ];
        const to = s.got && seg ? s.socks.findIndex((k) => k.id === s.got) : -1;
        return (
          <>
            {heads.map((h) => (
              <Say
                key={h.key}
                x={h.x}
                y={headY}
                text={h.text}
                size={v.pick(17, 12.5)}
                dim={
                  !(s.look === "shared"
                    ? h.key === "dst"
                    : s.look === "peer" && h.key !== "sock" && h.key !== "dst")
                }
              />
            ))}
            <Block
              key="server"
              x={col.dst}
              y={rowsY}
              w={w.dst}
              h={blockH}
              depth={v.pick(14, 8)}
              tone={s.look === "shared" || s.compared === "dst" ? "focus" : "dark"}
              lift={s.look === "shared"}
              label={`:${SERVER.port}`}
              sub={SERVER.addr}
              size={v.pick(30, 20)}
            />
            {s.socks.map((k, i) => {
              const y = rowY(i);
              const got = s.got === k.id;
              const dim = out(k);
              const isNew = got && k.id === "D";
              const from = isNew ? { x: col.sock, y: rowY(s.socks.length - 1) } : undefined;
              const host = k.peer ? (k.peer.addr === PC1 ? "violet" : "teal") : "idle";
              return [
                <Block
                  key={`addr-${k.id}`}
                  x={col.addr}
                  y={y}
                  w={w.addr}
                  h={rowH}
                  depth={v.pick(10, 6)}
                  tone={k.peer ? (hit(k, "addr") ? "focus" : host) : "ghost"}
                  dim={dim}
                  label={k.peer ? k.peer.addr : ko ? "누구든" : "anyone"}
                  mono={k.peer !== null}
                  size={v.pick(20, 13)}
                  from={from}
                />,
                <Block
                  key={`port-${k.id}`}
                  x={col.port}
                  y={y}
                  w={w.port}
                  h={rowH}
                  depth={v.pick(10, 6)}
                  tone={k.peer ? (hit(k, "port") ? "focus" : "idle") : "ghost"}
                  dim={dim}
                  label={k.peer ? String(k.peer.port) : "*"}
                  size={v.pick(22, 14)}
                  from={from}
                />,
                <Block
                  key={`sock-${k.id}`}
                  x={col.sock}
                  y={y}
                  w={w.sock}
                  h={rowH}
                  depth={v.pick(10, 6)}
                  tone={got ? "done" : "active"}
                  lift={got}
                  dim={dim}
                  label={NAME(k)}
                  mono={false}
                  size={v.pick(22, 15)}
                  from={from}
                />,
              ];
            })}
            {seg
              ? [
                  <Block
                    key={`seg-dst-${seg.n}`}
                    x={col.dst}
                    y={segY}
                    w={w.dst}
                    h={v.pick(60, 44)}
                    depth={v.pick(10, 6)}
                    tone={s.compared ? "focus" : "dark"}
                    label={`${SERVER.addr}:${SERVER.port}`.slice(v.narrow ? SERVER.addr.length : 0)}
                    sub={ko ? "도착" : "to"}
                    size={v.pick(19, 16)}
                    from={{ x: col.dst, y: -40 }}
                  />,
                  <Block
                    key={`seg-addr-${seg.n}`}
                    x={col.addr}
                    y={segY}
                    w={w.addr}
                    h={v.pick(60, 44)}
                    depth={v.pick(10, 6)}
                    tone={
                      s.compared === "addr" || s.compared === "port"
                        ? "focus"
                        : seg.from.addr === PC1
                          ? "violet"
                          : "teal"
                    }
                    label={seg.from.addr}
                    sub={ko ? "출발 주소" : "from address"}
                    size={v.pick(20, 13)}
                    from={{ x: col.addr, y: -40 }}
                  />,
                  <Block
                    key={`seg-port-${seg.n}`}
                    x={col.port}
                    y={segY}
                    w={w.port}
                    h={v.pick(60, 44)}
                    depth={v.pick(10, 6)}
                    tone={s.compared === "port" ? "focus" : "idle"}
                    label={String(seg.from.port)}
                    sub={ko ? "출발 포트" : v.narrow ? "port" : "from port"}
                    size={v.pick(22, 14)}
                    from={{ x: col.port, y: -40 }}
                  />,
                  <Block
                    key={`seg-data-${seg.n}`}
                    x={to < 0 ? col.sock : col.sock + v.pick(58, 22)}
                    y={to < 0 ? segY : rowY(to) - rowH / 2 - v.pick(12, 8)}
                    w={to < 0 ? w.sock : v.pick(84, 48)}
                    h={to < 0 ? v.pick(60, 44) : v.pick(34, 24)}
                    depth={v.pick(8, 5)}
                    tone="active"
                    label={seg.syn ? "SYN" : ko ? "데이터" : "data"}
                    sub={
                      to < 0
                        ? seg.syn
                          ? ko
                            ? "연결 요청"
                            : "request"
                          : ko
                            ? "내용"
                            : "content"
                        : undefined
                    }
                    mono={false}
                    size={to < 0 ? v.pick(22, 15) : v.pick(17, 12)}
                    after={to < 0 ? 0 : 1}
                    from={{ x: col.sock, y: -40 }}
                  />,
                ]
              : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
