"use client";

// accept 를 기다리는 줄 (NET-001): 커널 안에 칸 줄이 둘 있다. 연결은 위 줄에서 아래 줄로 내려가고, 앱은 아래 줄 맨 앞을 꺼낸다.
import {
  Block,
  Cross,
  Device,
  Say,
  ScenePlayer,
  Shelf,
  Zone,
  spread,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { SLOTS, describe, scenarios } from "./frames";

export function ListenBacklogScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "맺는 것은 커널, 꺼내는 것은 앱" : "The kernel connects, the app only picks up"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const zone = v.pick({ x: 474, y: 264, w: 470, h: 424 }, { x: 200, y: 212, w: 376, h: 224 });
        const row = { half: v.pick(196, 178), ready: v.pick(396, 278) };
        const pitch = v.pick(104, 86);
        const cell = v.pick({ w: 88, h: 74 }, { w: 72, h: 42 });
        // 맨 앞(0번)이 앱에 가까운 오른쪽이다
        const slot = (line: "half" | "ready", i: number): Point => ({
          x: spread(zone.x, SLOTS, pitch, SLOTS - 1 - i),
          y: row[line],
        });
        const client = v.pick({ x: 118, y: 190 }, { x: 62, y: 44 });
        const app = v.pick({ x: 838, y: 374 }, { x: 330, y: 378 });
        const gate = v.pick({ x: 196, y: 190 }, { x: 122, y: 64 });
        const taken = (i: number) =>
          v.pick({ x: 788 + i * 98, y: 232 }, { x: 144 + i * 84, y: 380 });
        const doors = v.pick({ x: 146, y: 360 }, { x: 214, y: 52 });
        const ids = [
          ...s.half.map((id, i) => ({ id, at: slot("half", i), done: false })),
          ...s.ready.map((id, i) => ({ id, at: slot("ready", i), done: true })),
          ...s.app.map((id, i) => ({ id, at: taken(i), done: true })),
        ];
        const below = row.half + cell.h / 2 + v.pick(7, 6);
        return (
          <>
            <Zone
              key="kernel"
              x={zone.x}
              y={zone.y}
              w={zone.w}
              h={zone.h}
              label={ko ? "운영체제의 TCP" : "The operating system's TCP"}
              size={v.pick(19, 13.5)}
            />
            <Shelf key="shelf-half" x={zone.x} y={below} w={pitch * SLOTS + v.pick(6, 2)} />
            <Shelf
              key="shelf-ready"
              x={zone.x}
              y={row.ready + cell.h / 2 + v.pick(7, 6)}
              w={pitch * SLOTS + v.pick(6, 2)}
            />
            <Say
              key="name-half"
              x={zone.x}
              y={row.half - cell.h / 2 - v.pick(30, 19)}
              text={ko ? "반쯤 맺어진 요청" : "Half-open requests"}
              size={v.pick(19, 13)}
            />
            <Say
              key="name-ready"
              x={zone.x}
              y={row.ready - cell.h / 2 - v.pick(30, 19)}
              text={ko ? "accept 를 기다리는 연결" : "Waiting for accept"}
              size={v.pick(19, 13)}
            />
            {(["half", "ready"] as const).map((line) =>
              Array.from({ length: SLOTS }, (_, i) =>
                i < s[line].length ? null : (
                  <Block
                    key={`${line}-${i}`}
                    x={slot(line, i).x}
                    y={slot(line, i).y}
                    w={cell.w}
                    h={cell.h}
                    tone="ghost"
                  />
                ),
              ),
            )}
            <Device
              key="client"
              kind={s.flood ? "person" : "pc"}
              x={client.x}
              y={client.y}
              size={v.pick(100, 58)}
              label={s.flood ? (ko ? "공격자" : "Attacker") : ko ? "클라이언트" : "Clients"}
              labelSize={v.pick(19, 13.5)}
              tone={s.flood ? "danger" : "active"}
            />
            <Device
              key="app"
              kind="terminal"
              x={app.x}
              y={app.y}
              size={v.pick(112, 66)}
              label={s.app.length ? "accept()" : ko ? "내 앱" : "My app"}
              labelSize={v.pick(20, 14)}
              tone={s.app.length ? "done" : "idle"}
              lift={s.app.length > 0}
            />
            {ids.map(({ id, at, done }, i) => {
              const attacker = id.startsWith("x");
              const arriving = s.now === id || (s.now === "x" && attacker);
              return (
                <Block
                  key={id}
                  x={at.x}
                  y={at.y}
                  w={cell.w}
                  h={cell.h}
                  depth={v.pick(12, 7)}
                  tone={attacker ? "danger" : done ? "done" : "focus"}
                  label={attacker ? "SYN" : id}
                  size={attacker ? v.pick(24, 15) : v.pick(34, 22)}
                  lift={s.now === id}
                  from={attacker ? gate : id === "A" && s.flood ? doors : gate}
                  after={arriving && attacker ? i * 0.5 : 0}
                />
              );
            })}
            {s.outside ? (
              <Block
                key={`outside-${s.outside.what}`}
                x={doors.x}
                y={doors.y}
                w={v.pick(
                  s.outside.what === "cookie" ? 150 : 110,
                  s.outside.what === "cookie" ? 108 : 78,
                )}
                h={v.pick(74, 46)}
                tone={s.outside.what === "cookie" ? "teal" : "idle"}
                label={s.outside.what === "cookie" ? "SYN+ACK" : "A"}
                sub={s.outside.what === "cookie" ? (ko ? "쿠키를 담음" : "with a cookie") : "SYN"}
                size={v.pick(24, 15)}
                lift={s.outside.what === "cookie"}
                from={
                  s.outside.what === "cookie"
                    ? slot("half", SLOTS - 1)
                    : { x: doors.x, y: doors.y + v.pick(90, -30) }
                }
              />
            ) : null}
            {s.outside?.what === "dropped" ? (
              <Cross
                key="no-room"
                x={doors.x + v.pick(55, 39)}
                y={doors.y - v.pick(37, 23)}
                r={v.pick(18, 12)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
