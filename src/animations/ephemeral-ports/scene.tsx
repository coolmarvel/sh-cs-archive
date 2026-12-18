"use client";

// 임시 포트와 고갈 (NET-013): 아래 선반의 번호표가 연결마다 올라가 PC 와 서버 사이의 선에 걸린다.
import {
  Block,
  Cross,
  Device,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { PORTS, describe, scenarios, type Use } from "./frames";

export function EphemeralPortsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "연결마다 번호 하나를 빌린다" : "Each connection borrows a number"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const pc: Point = v.pick({ x: 128, y: 186 }, { x: 54, y: 170 });
        const server = {
          1: v.pick({ x: 822, y: 142 }, { x: 344, y: 124 }),
          2: v.pick({ x: 822, y: 318 }, { x: 344, y: 290 }),
        };
        const shelf = { x: v.cx, y: v.pick(446, 398), w: v.pick(640, 352) };
        const plate = v.pick({ w: 128, h: 46 }, { w: 78, h: 38 });
        const slot = (port: number): Point => ({
          x: shelf.x + (PORTS.indexOf(port as 40000) - 1.5) * v.pick(152, 86),
          y: shelf.y - plate.h / 2,
        });
        const lane = (u: { port: number; server: number }): Point =>
          u.server === 2
            ? { x: v.pick(474, 200), y: v.pick(318, 282) }
            : {
                x: v.pick(474, 200),
                y: v.pick(70, 46) + PORTS.indexOf(u.port as 40000) * v.pick(58, 54),
              };
        const same = (u: Use) => s.now?.port === u.port && s.now.server === u.server;
        const free = (port: number) => !s.uses.some((u) => u.port === port && u.server === 1);
        return (
          <>
            {s.uses.map((u) => [
              <Wire
                key={`in-${u.server}-${u.port}`}
                from={{ x: pc.x + v.pick(58, 34), y: pc.y }}
                to={{ x: lane(u).x - plate.w / 2, y: lane(u).y }}
                tone={u.state === "wait" ? "idle" : "active"}
                active={same(u) && u.state === "open"}
                broken={u.state === "wait"}
              />,
              <Wire
                key={`out-${u.server}-${u.port}`}
                from={{ x: lane(u).x + plate.w / 2, y: lane(u).y }}
                to={{ x: server[u.server].x - v.pick(54, 34), y: server[u.server].y }}
                tone={u.state === "wait" ? "idle" : "active"}
                active={same(u) && u.state === "open"}
                broken={u.state === "wait"}
              />,
            ])}
            <Device
              key="pc"
              kind="pc"
              x={pc.x}
              y={pc.y}
              size={v.pick(104, 58)}
              label="PC"
              labelSize={v.pick(20, 14)}
              tone={s.failed ? "danger" : "active"}
              lift={s.failed}
            />
            <Device
              key="server-1"
              kind="server"
              x={server[1].x}
              y={server[1].y}
              size={v.pick(100, 58)}
              label={ko ? "서버 1" : "Server 1"}
              labelSize={v.pick(20, 14)}
              tone="done"
              dim={s.failed}
            />
            {s.two ? (
              <Device
                key="server-2"
                kind="server"
                x={server[2].x}
                y={server[2].y}
                size={v.pick(100, 58)}
                label={ko ? "서버 2" : "Server 2"}
                labelSize={v.pick(20, 14)}
                tone="violet"
              />
            ) : null}
            <Shelf
              key="shelf"
              x={shelf.x}
              y={shelf.y}
              w={shelf.w}
              tone={s.look ? "focus" : "idle"}
            />
            <Say
              key="shelf-name"
              x={shelf.x}
              y={v.pick(486, 432)}
              text={ko ? "PC 의 임시 포트 선반" : "The PC's shelf of ephemeral ports"}
              size={v.pick(19, 14)}
              tone={s.look ? "focus" : undefined}
              dim={!s.look}
            />
            {PORTS.map((port) => (
              <Block
                key={`hole-${port}`}
                x={slot(port).x}
                y={slot(port).y}
                w={plate.w}
                h={plate.h}
                tone="ghost"
              />
            ))}
            {PORTS.map((port) => {
              const u = s.uses.find((x) => x.port === port && x.server === 1);
              const at = u ? lane(u) : slot(port);
              const mine = u !== undefined && same(u);
              return (
                <Block
                  key={`plate-${port}`}
                  x={at.x}
                  y={at.y}
                  w={plate.w}
                  h={plate.h}
                  depth={v.pick(9, 6)}
                  tone={
                    u
                      ? u.state === "wait"
                        ? "idle"
                        : mine
                          ? "focus"
                          : "done"
                      : s.look === "shelf" || free(port)
                        ? "active"
                        : "idle"
                  }
                  lift={mine}
                  label={String(port)}
                  size={v.pick(21, 14.5)}
                />
              );
            })}
            {s.uses
              .filter((u) => u.server === 2)
              .map((u) => (
                <Block
                  key={`plate2-${u.port}`}
                  x={lane(u).x}
                  y={lane(u).y}
                  w={plate.w}
                  h={plate.h}
                  depth={v.pick(9, 6)}
                  tone={same(u) ? "focus" : "violet"}
                  lift={same(u)}
                  label={String(u.port)}
                  size={v.pick(21, 14.5)}
                  from={pc}
                />
              ))}
            {s.failed
              ? [
                  <Wire
                    key="fail-wire"
                    from={{ x: pc.x, y: pc.y + v.pick(88, 62) }}
                    to={{ x: pc.x, y: v.pick(370, 316) }}
                    tone="danger"
                    broken
                  />,
                  <Cross key="fail" x={pc.x} y={v.pick(330, 280)} r={v.pick(20, 14)} after={0.5} />,
                  <Pill
                    key="fail-text"
                    x={v.pick(474, 200)}
                    y={v.pick(318, 282)}
                    text={ko ? "다섯째: 빈 번호 없음" : "Fifth: no free number"}
                    tone="danger"
                    size={v.pick(20, 13.5)}
                    after={0.5}
                  />,
                ]
              : null}
            {s.waited !== null ? (
              <Device
                key="clock"
                kind="clock"
                x={pc.x}
                y={v.pick(328, 276)}
                size={v.pick(80, 48)}
                minutes={s.waited}
                label={ko ? `${s.waited}초` : `${s.waited} s`}
                labelSize={v.pick(18, 13.5)}
                tone={s.waited ? "done" : "focus"}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
