"use client";

// 포트 포워딩 (NET-008): 위는 바깥, 가운데는 벽(공유기), 아래는 안쪽. 벽에 난 8080번 문이 규칙이다.
// 헤어핀은 안쪽에서 문까지 올라갔다가 꺾여 내려온다.
import { Block, Card, Cross, Device, Say, ScenePlayer, Wire, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ADDR, describe, scenarios, type Place } from "./frames";

export function PortForwardingScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "포트 포워딩: 벽에 문 하나 내기" : "Port forwarding: a door in the wall"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const p = s.packet;
        const guest = v.pick({ x: 480, y: 78 }, { x: 200, y: 46 });
        const wall = v.pick({ x: 480, y: 270 }, { x: 200, y: 164 });
        const a = v.pick({ x: 180, y: 408 }, { x: 84, y: 352 });
        const b = v.pick({ x: 780, y: 408 }, { x: 316, y: 352 });
        const spot: Record<Place, Point> = {
          outside: v.pick({ x: 480, y: 172 }, { x: 200, y: 104 }),
          inside: v.pick({ x: 480, y: 358 }, { x: 200, y: 222 }),
          a: v.pick({ x: 392, y: 424 }, { x: 138, y: 284 }),
          b: v.pick({ x: 568, y: 424 }, { x: 262, y: 284 }),
        };
        const doorDown = { x: wall.x, y: wall.y + v.pick(34, 24) };
        // 벽을 드나들 때는 문을 지나는 길로
        const via =
          p?.kind === "request" && p.at === "b" && s.inner
            ? [spot.inside, { x: spot.inside.x, y: spot.inside.y - v.pick(22, 14) }, spot.b]
            : undefined;
        const from: Point = p?.kind === "reply" ? b : s.inner ? a : guest;
        const toneOf = s.refused ? "danger" : s.open ? "done" : "idle";
        return (
          <>
            {s.inner ? null : (
              <Wire
                key="w-guest"
                from={guest}
                to={wall}
                active={p?.at === "outside" && !s.refused && !s.unknown}
              />
            )}
            <Wire
              key="w-a"
              from={doorDown}
              to={a}
              tone={s.unknown ? "danger" : "active"}
              broken={!s.inner}
              active={s.inner && (p?.at === "a" || (p?.kind === "request" && p.at === "inside"))}
              dim={!s.inner && !s.unknown}
            />
            <Wire
              key="w-b"
              from={doorDown}
              to={b}
              tone={s.unknown ? "danger" : "done"}
              broken={!s.open}
              active={s.open && (p?.at === "b" || (p?.kind === "reply" && p.at === "inside"))}
              dim={!s.open && !s.unknown}
            />
            {s.inner ? null : (
              <Device
                key="guest"
                kind="phone"
                x={guest.x}
                y={guest.y}
                size={v.pick(70, 50)}
                tone={p?.at === "outside" ? "active" : "idle"}
              />
            )}
            {s.inner ? (
              <Device
                key="net"
                kind="cloud"
                x={wall.x}
                y={v.pick(126, 78)}
                size={v.pick(130, 80)}
                label={ko ? "바깥은 거치지 않음" : "Never goes outside"}
                labelSize={v.pick(17, 13)}
                tone="idle"
                dim
              />
            ) : (
              <>
                <Say
                  key="guest-name"
                  x={guest.x + v.pick(48, 34)}
                  y={guest.y - v.pick(14, 9)}
                  text={ko ? "바깥 손님" : "Guest outside"}
                  size={v.pick(19, 14)}
                  anchor="start"
                />
                <Say
                  key="guest-ip"
                  x={guest.x + v.pick(48, 34)}
                  y={guest.y + v.pick(14, 10)}
                  text="192.0.2.77"
                  size={v.pick(17, 13)}
                  mono
                  dim
                  anchor="start"
                />
              </>
            )}
            {(["left", "right"] as const).map((side) => (
              <Block
                key={`wall-${side}`}
                x={wall.x + (side === "left" ? -1 : 1) * v.pick(248, 120)}
                y={wall.y}
                w={v.pick(305, 128)}
                h={v.pick(50, 36)}
                depth={v.pick(14, 10)}
                tone="dark"
                label={side === "left" ? (ko ? "공유기" : "Router") : ADDR.router}
                mono={side === "right"}
                size={v.pick(20, 13)}
              />
            ))}
            <Block
              key="door"
              x={wall.x}
              y={wall.y}
              w={v.pick(190, 112)}
              h={v.pick(66, 46)}
              tone={toneOf}
              label="8080"
              sub={s.open ? "-> B:80" : ko ? "규칙 없음" : "no rule"}
              size={v.pick(27, 18)}
              lift={s.refused || (s.open && (p === null || p.at === "inside"))}
            />
            <Device
              key="a"
              kind="pc"
              x={a.x}
              y={a.y}
              size={v.pick(80, 54)}
              label="A"
              sub={ADDR.a}
              labelSize={v.pick(18, 14.5)}
              tone={p?.at === "a" ? "active" : "idle"}
              lift={p?.at === "a"}
            />
            <Device
              key="b"
              kind="server"
              x={b.x}
              y={b.y}
              size={v.pick(80, 54)}
              label="B"
              sub="192.168.0.20"
              labelSize={v.pick(18, 14.5)}
              tone={p?.at === "b" ? "done" : "idle"}
              lift={p?.at === "b"}
            />
            {s.unknown
              ? [a, b].map((to, i) => (
                  <Say
                    key={`ask-${i}`}
                    x={(doorDown.x + to.x) / 2 + v.pick(0, i ? 22 : -22)}
                    y={(doorDown.y + to.y) / 2 - v.pick(26, 4)}
                    text="?"
                    size={v.pick(44, 30)}
                    tone="danger"
                  />
                ))
              : null}
            {p ? (
              <Card
                key={`${p.kind}-${s.open}`}
                tone={s.refused ? "danger" : p.kind === "request" ? "active" : "teal"}
                x={spot[p.at].x}
                y={spot[p.at].y}
                w={v.pick(300, 226)}
                size={v.pick(18, 13)}
                from={from}
                via={via}
                rows={(["src", "dst"] as const).map((f) => ({
                  name: f === "src" ? (ko ? "출발" : "From") : ko ? "도착" : "To",
                  value: p[f],
                  tone: p.changed.includes(f) ? "focus" : undefined,
                }))}
              />
            ) : null}
            {s.refused ? (
              <Cross
                x={spot.outside.x + v.pick(150, 113)}
                y={spot.outside.y - v.pick(34, 24)}
                r={v.pick(19, 13)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
