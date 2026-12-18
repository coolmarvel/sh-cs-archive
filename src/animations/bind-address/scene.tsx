"use client";

// 0.0.0.0 과 127.0.0.1 (NET-013): 가운데가 서버 컴퓨터, 테두리의 세 상자가 주소마다 하나인 문이다.
// 소켓에서 지키는 문으로만 선이 이어진다. 루프백 문은 컴퓨터 안쪽에 있어 밖에서 닿지 않는다.
import {
  Block,
  Cross,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ADDR, DOORS, describe, opens, scenarios, type Door, type Visitor } from "./frames";

export function BindAddressScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "bind 는 지킬 문을 고르는 일" : "bind chooses which doors to watch"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const zone = v.pick({ x: 480, y: 270, w: 560, h: 440 }, { x: 200, y: 273, w: 376, h: 314 });
        const sock = v.pick({ x: 480, y: 144 }, { x: 200, y: 182 });
        const door: Record<Door, Point> = {
          lan: v.pick({ x: 306, y: 276 }, { x: 82, y: 284 }),
          vpn: v.pick({ x: 654, y: 276 }, { x: 318, y: 284 }),
          loop: v.pick({ x: 480, y: 276 }, { x: 200, y: 284 }),
        };
        const dw = v.pick(152, 104);
        const dh = v.pick(72, 56);
        const visitor: Record<Visitor, Point> = {
          local: v.pick({ x: 480, y: 404 }, { x: 200, y: 366 }),
          pc1: v.pick({ x: 90, y: 270 }, { x: 60, y: 56 }),
          pc2: v.pick({ x: 870, y: 270 }, { x: 340, y: 56 }),
        };
        const NAME: Record<Visitor, string> = {
          local: ko ? "같은 컴퓨터의 프로그램" : "Program on this computer",
          pc1: "PC 1",
          pc2: "PC 2",
        };
        const at = s.visit;
        // 손님에서 문까지의 길
        const path = (who: Visitor, d: Door): Point[] => {
          const p = visitor[who];
          const q = door[d];
          if (who === "local")
            return d === "loop"
              ? [
                  { x: p.x, y: p.y - v.pick(46, 32) },
                  { x: q.x, y: q.y + dh / 2 },
                ]
              : [
                  { x: p.x - v.pick(58, 34), y: p.y },
                  { x: q.x, y: p.y },
                  { x: q.x, y: q.y + dh / 2 },
                ];
          if (v.narrow)
            return [
              { x: q.x, y: p.y + 66 },
              { x: q.x, y: q.y - dh / 2 - 6 },
            ];
          const side = who === "pc1" ? -1 : 1;
          return [
            { x: p.x - side * 62, y: q.y },
            // 오른쪽에서 오면 상자의 옆면만큼 앞에서 멈춘다
            { x: q.x + (side * dw) / 2 + (side > 0 ? 14 : 0), y: q.y },
          ];
        };
        const way = at ? path(at.who, at.door) : [];
        const end = way.at(-1);
        return (
          <>
            <Zone
              key="computer"
              x={zone.x}
              y={zone.y}
              w={zone.w}
              h={zone.h}
              label={ko ? "서버 컴퓨터" : "Server computer"}
              size={v.pick(20, 14)}
            />
            {DOORS.map((d) =>
              s.bind && opens(s.bind, d) ? (
                <Wire
                  key={`watch-${d}`}
                  from={{
                    x: sock.x + (d === "loop" ? 0 : (d === "lan" ? -1 : 1) * v.pick(90, 56)),
                    y: sock.y + (d === "loop" ? v.pick(32, 25) : 0),
                  }}
                  bend={
                    d === "loop"
                      ? []
                      : [{ x: door[d].x + (v.narrow ? (d === "lan" ? 30 : -30) : 0), y: sock.y }]
                  }
                  to={{
                    x: door[d].x + (v.narrow && d !== "loop" ? (d === "lan" ? 30 : -30) : 0),
                    y: door[d].y - dh / 2 - v.pick(10, 6),
                  }}
                  tone="done"
                  active={at?.door === d && at.ok}
                />
              ) : null,
            )}
            {at && end ? (
              <Wire
                key={`visit-${at.who}-${at.door}`}
                from={way[0]}
                bend={way.slice(1, -1)}
                to={end}
                tone={at.ok ? "active" : "danger"}
                active={at.ok}
                broken={!at.ok}
                arrow
              />
            ) : null}
            <Block
              key="socket"
              x={sock.x}
              y={sock.y}
              w={v.pick(180, 112)}
              h={v.pick(64, 50)}
              depth={v.pick(12, 8)}
              tone={s.bind ? "done" : "ghost"}
              lift={s.bind !== null && at === null && s.done.length === 0}
              label={s.bind ?? (ko ? "듣는 소켓" : "Socket")}
              sub={
                s.bind
                  ? ko
                    ? "8080번 듣는 소켓"
                    : v.narrow
                      ? "listening :8080"
                      : "listening on 8080"
                  : ko
                    ? "아직 안 묶음"
                    : "not bound"
              }
              mono={false}
              size={v.pick(22, 15)}
            />
            {DOORS.map((d) => {
              const watched = s.bind !== null && opens(s.bind, d);
              const here = at?.door === d;
              return (
                <Block
                  key={`door-${d}`}
                  x={door[d].x}
                  y={door[d].y}
                  w={dw}
                  h={dh}
                  depth={v.pick(12, 7)}
                  tone={here ? (at.ok ? "focus" : "danger") : watched ? "teal" : "dark"}
                  label={ADDR[d]}
                  sub={
                    d === "loop"
                      ? ko
                        ? "루프백"
                        : "loopback"
                      : d === "lan"
                        ? ko
                          ? "카드 1"
                          : "card 1"
                        : ko
                          ? "카드 2"
                          : "card 2"
                  }
                  mono={false}
                  size={v.pick(21, 14)}
                />
              );
            })}
            {(["pc1", "pc2", "local"] as const).map((who) => (
              <Device
                key={who}
                kind={who === "local" ? "terminal" : "pc"}
                x={visitor[who].x}
                y={visitor[who].y}
                size={who === "local" ? v.pick(84, 54) : v.pick(92, 56)}
                label={NAME[who]}
                labelSize={v.pick(18, 13.5)}
                tone={at?.who === who ? (at.ok ? "active" : "danger") : "idle"}
                lift={at?.who === who}
              />
            ))}
            {at && end ? (
              at.ok ? (
                <Pill
                  key="ok"
                  x={door[at.door].x}
                  y={door[at.door].y + (at.who === "local" ? -1 : 1) * v.pick(64, 48)}
                  text={ko ? "받음" : "accepted"}
                  tone="done"
                  size={v.pick(18, 13)}
                  after={0.8}
                />
              ) : (
                [
                  <Cross
                    key="no"
                    x={(way.at(-2)!.x + end.x) / 2}
                    y={(way.at(-2)!.y + end.y) / 2}
                    r={v.pick(17, 12)}
                    after={0.8}
                  />,
                  <Pill
                    key="no-text"
                    x={door[at.door].x}
                    y={door[at.door].y + (at.who === "local" ? -1 : 1) * v.pick(64, 48)}
                    text={ko ? "거절" : "refused"}
                    tone="danger"
                    size={v.pick(18, 13)}
                    after={0.8}
                  />,
                ]
              )
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
