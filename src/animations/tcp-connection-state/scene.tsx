"use client";

// 연결은 양쪽의 기록 (NET-001): 위에는 두 대와 선 하나, 아래에는 각자 든 두꺼운 기록 카드. 선 위는 보낼 때만 찬다.
import { Block, Card, Cross, Device, ScenePlayer, Wire, cardHeight } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { CLIENT, SERVER, describe, scenarios, type Paper } from "./frames";

export function TcpConnectionStateScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "연결은 두 대가 각자 든 기록이다" : "A connection is a record on each side"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const x = { client: v.pick(220, 102), server: v.pick(740, 290) };
        const top = v.pick(128, 100);
        const cardY = v.pick(376, 304);
        const cardW = v.pick(330, 176);
        const size = v.pick(20, 13);
        const reach = v.pick(64, 42);
        const p = s.packet;
        const start = p?.to === "server" ? x.client + reach : x.server - reach;
        const stop = p?.to === "server" ? x.server - v.pick(130, 72) : x.client + v.pick(130, 72);
        const sent = p?.to === "server" ? "client" : "server";
        const card = (side: "client" | "server", paper: Paper | null) => {
          const me = side === "client" ? CLIENT : SERVER;
          const peer = side === "client" ? SERVER : CLIENT;
          const moved = p?.kind === "data";
          // 주소 줄의 색: 클라이언트는 보라, 서버는 청록
          const tint = (who: "client" | "server") =>
            s.look === "ends" || s.look === `${who} end`
              ? who === "client"
                ? ("violet" as const)
                : ("teal" as const)
              : undefined;
          return paper ? (
            <Card
              key={`${side}-record`}
              x={x[side]}
              y={cardY}
              w={cardW}
              depth={v.pick(14, 7)}
              size={size}
              tone={s.look === "client" && side === "client" ? "active" : "dark"}
              lift={s.look === "client" ? side === "client" : s.look !== null}
              from={{ x: x[side], y: top }}
              after={moved && sent !== side ? 1 : 0}
              title={ko ? "연결 기록" : "Connection record"}
              rows={[
                {
                  name: ko ? "나" : "Me",
                  value: me,
                  tone: tint(side),
                },
                {
                  name: ko ? "상대" : "Peer",
                  value: peer,
                  tone: tint(side === "client" ? "server" : "client"),
                },
                {
                  name: ko ? "보낼" : "Send",
                  value: String(paper.send),
                  tone: s.look === "send" || (moved && sent === side) ? "focus" : undefined,
                },
                {
                  name: ko ? "받을" : "Recv",
                  value: String(paper.receive),
                  tone: s.look === "receive" || (moved && sent !== side) ? "focus" : undefined,
                },
              ]}
            />
          ) : (
            <Block
              key={`${side}-none`}
              x={x[side]}
              y={cardY}
              w={cardW}
              h={cardHeight(4, size, true)}
              tone="ghost"
              label={ko ? "기록 없음" : "no record"}
              mono={false}
              size={v.pick(24, 16)}
              after={p?.kind === "rst" ? 1 : 0}
            />
          );
        };
        return (
          <>
            <Wire
              key="cable"
              from={{ x: x.client + reach, y: top }}
              to={{ x: x.server - reach, y: top }}
              active={p !== null}
              tone={p?.kind === "rst" ? "danger" : "active"}
              broken={!s.cable}
            />
            {(["client", "server"] as const).map((side) => (
              <Device
                key={side}
                kind={side === "client" ? "pc" : "server"}
                x={x[side]}
                y={top}
                size={v.pick(112, 70)}
                label={side === "client" ? (ko ? "클라이언트" : "Client") : ko ? "서버" : "Server"}
                labelSize={v.pick(20, 14)}
                tone={s[side] ? "active" : "idle"}
              />
            ))}
            {card("client", s.client)}
            {card("server", s.server)}
            {s.cable ? null : <Cross key="cut" x={v.cx} y={top} r={v.pick(24, 15)} after={0} />}
            {p ? (
              <Block
                key={`${p.kind}-${p.to}-${p.bytes}`}
                x={stop}
                y={top}
                w={v.pick(128, 66)}
                h={v.pick(54, 32)}
                tone={p.kind === "rst" ? "danger" : "focus"}
                label={p.kind === "rst" ? "RST" : ko ? `${p.bytes}바이트` : `${p.bytes} bytes`}
                mono={false}
                size={v.pick(20, 12.5)}
                from={{ x: start, y: top }}
                via={[
                  { x: start, y: top },
                  { x: stop, y: top },
                ]}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
