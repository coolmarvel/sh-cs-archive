"use client";

// SO_REUSEADDR (NET-013): 왼쪽이 옛 서버, 오른쪽이 새 서버, 아래가 8080번 포트를 잡고 있는 것들이다.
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
import { describe, scenarios } from "./frames";

export function ReuseAddressScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const onOff = (on: boolean) => (ko ? (on ? "켬" : "끔") : on ? "on" : "off");
  return (
    <ScenePlayer
      title={ko ? "남은 연결을 건너뛰는 설정" : "An option to skip leftover connections"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const old: Point = v.pick({ x: 170, y: 96 }, { x: 82, y: 56 });
        const fresh: Point = v.pick({ x: 790, y: 96 }, { x: 318, y: 56 });
        const pillY = v.pick(202, 124);
        const listen: Point = v.pick({ x: 250, y: 376 }, { x: 109, y: 300 });
        const conn: Point = v.pick({ x: 530, y: 376 }, { x: 291, y: 300 });
        const guest: Point = v.pick({ x: 820, y: 366 }, { x: 291, y: 396 });
        const w = v.pick(230, 162);
        const h = v.pick(92, 70);
        const mine = s.bind === true;
        const failed = s.bind === false;
        return (
          <>
            <Zone
              key="port"
              x={v.pick(390, 200)}
              y={v.pick(376, 294)}
              w={v.pick(580, 364)}
              h={v.pick(204, 132)}
              label={ko ? "8080번 포트를 쓰는 것" : "What is using port 8080"}
              size={v.pick(18, 13)}
            />
            {s.conn || s.oldOn ? (
              <Wire
                key="guest-wire"
                from={v.pick({ x: conn.x + w / 2, y: conn.y }, { x: conn.x, y: conn.y + h / 2 })}
                to={v.pick({ x: guest.x - 58, y: conn.y }, { x: guest.x, y: guest.y - 26 })}
                tone="active"
                broken={s.conn?.kind === "time-wait"}
              />
            ) : null}
            <Device
              key="old"
              kind="terminal"
              x={old.x}
              y={old.y}
              size={v.pick(96, 56)}
              label={ko ? `옛 서버${s.oldOn ? "" : " 꺼짐"}` : `Old server${s.oldOn ? "" : " off"}`}
              labelSize={v.pick(19, 14)}
              tone={s.oldOn ? "active" : "idle"}
              dim={!s.oldOn}
            />
            <Device
              key="new"
              kind="terminal"
              x={fresh.x}
              y={fresh.y}
              size={v.pick(96, 56)}
              label={ko ? "새 서버" : "New server"}
              labelSize={v.pick(19, 14)}
              tone={failed ? "danger" : mine ? "done" : "idle"}
              lift={s.now === "bind"}
            />
            {(
              [
                ["old", old.x, s.opt.old],
                ["new", fresh.x, s.opt.fresh],
              ] as const
            ).map(([id, x, on]) => (
              <Pill
                key={`opt-${id}`}
                x={x}
                y={pillY}
                text={`SO_REUSEADDR ${onOff(on)}`}
                tone={on ? "focus" : "idle"}
                size={v.pick(17, 12)}
              />
            ))}
            <Device
              key="guest"
              kind="pc"
              x={guest.x}
              y={guest.y}
              size={v.pick(88, 46)}
              label={ko ? "손님" : "Guest"}
              labelSize={v.pick(19, 13.5)}
              tone={s.conn?.kind === "established" ? "active" : "idle"}
            />
            {s.listen || mine ? null : (
              <Block key="hole-listen" x={listen.x} y={listen.y} w={w} h={h} tone="ghost" />
            )}
            {s.conn ? null : (
              <Block key="hole-conn" x={conn.x} y={conn.y} w={w} h={h} tone="ghost" />
            )}
            {s.listen ? (
              <Block
                key="listen-old"
                x={listen.x}
                y={listen.y}
                w={w}
                h={h}
                depth={v.pick(12, 8)}
                tone="active"
                label={ko ? "듣는 소켓" : "Listening"}
                sub={ko ? "옛 서버" : "old server"}
                mono={false}
                size={v.pick(24, 16)}
              />
            ) : null}
            {s.conn ? (
              <Block
                key="conn"
                x={conn.x}
                y={conn.y}
                w={w}
                h={h}
                depth={v.pick(12, 8)}
                tone={s.conn.kind === "time-wait" ? "violet" : "active"}
                lift={s.now === "conn"}
                label={s.conn.kind === "time-wait" ? "TIME-WAIT" : ko ? "연결" : "Connection"}
                sub={
                  s.conn.kind === "time-wait"
                    ? `SO_REUSEADDR ${onOff(s.conn.reuse)}`
                    : ko
                      ? "손님과 통신"
                      : "with the guest"
                }
                mono={false}
                size={v.pick(24, 16)}
              />
            ) : null}
            {s.bind !== null ? (
              <Block
                key="listen-new"
                x={mine ? listen.x : v.pick(530, 262)}
                y={mine ? listen.y : v.pick(96, 190)}
                w={mine ? w : v.pick(200, 130)}
                h={mine ? h : v.pick(72, 44)}
                depth={v.pick(12, 7)}
                tone={mine ? "done" : "danger"}
                lift={s.now === "bind"}
                label={mine ? (ko ? "듣는 소켓" : "Listening") : ":8080"}
                sub={
                  mine
                    ? ko
                      ? "새 서버"
                      : "new server"
                    : ko
                      ? "새 서버의 소켓"
                      : "asked by new server"
                }
                mono={false}
                size={v.pick(24, 15)}
                from={fresh}
              />
            ) : null}
            {failed
              ? [
                  <Cross
                    key="no"
                    x={v.pick(530, 262)}
                    y={v.pick(190, 156)}
                    r={v.pick(18, 12)}
                    after={0.5}
                  />,
                  <Pill
                    key="error"
                    x={v.pick(480, 92)}
                    y={v.pick(248, 190)}
                    text={v.narrow ? (ko ? "이미 쓰는 중" : "in use") : "Address already in use"}
                    tone="danger"
                    size={v.pick(19, 13.5)}
                    after={0.8}
                  />,
                ]
              : null}
            {s.waited !== null ? (
              <Device
                key="clock"
                kind="clock"
                x={v.pick(350, 200)}
                y={v.pick(96, 58)}
                size={v.pick(78, 46)}
                minutes={s.waited}
                label={ko ? `${s.waited}초` : `${s.waited} s`}
                labelSize={v.pick(19, 14)}
                tone={s.waited ? "done" : "focus"}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
