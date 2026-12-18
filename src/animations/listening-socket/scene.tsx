"use client";

// 듣는 소켓과 연결 소켓 (NET-013): 아래 줄의 왼쪽이 접수 창구(듣는 소켓), 오른쪽 셋이 손님마다의 상담 창구다.
// 연결 소켓은 접수 창구에서 나와 제 손님 아래로 미끄러져 간다.
import {
  Block,
  Cross,
  Device,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { GUESTS, PORT, describe, scenarios, type Guest } from "./frames";

export function ListeningSocketScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "맞는 소켓 하나, 맡는 소켓 여럿" : "One socket greets, many serve"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const desk = v.pick({ x: 182, y: 366 }, { x: 70, y: 336 });
        const deskSize = v.pick({ w: 204, h: 148 }, { w: 104, h: 118 });
        const counter = (g: Guest): Point => ({
          x: v.pick(422, 168) + GUESTS.indexOf(g) * v.pick(188, 82),
          y: desk.y,
        });
        const size = v.pick({ w: 158, h: 124 }, { w: 74, h: 100 });
        const guest = (g: Guest): Point => ({ x: counter(g).x, y: v.pick(110, 66) });
        const foot = v.pick(86, 60);
        const deskTop = desk.y - deskSize.h / 2;
        const mid = v.pick(228, 186);
        const portsOn = s.now === "ports";
        const fdOn = s.now === "fds";
        return (
          <>
            <Zone
              key="server"
              x={v.cx}
              y={v.pick(384, 344)}
              w={v.pick(864, 380)}
              h={v.pick(224, 196)}
              on={portsOn}
            />
            <Say
              key="server-name"
              x={v.cx}
              y={v.pick(472, 424)}
              text={ko ? "서버의 8080번 포트" : "Port 8080 of the server"}
              size={v.pick(19, 14)}
              tone={portsOn ? "focus" : undefined}
              dim={!portsOn}
            />
            {s.guests.map((g) => {
              const held = s.sockets.some((k) => k.guest === g);
              const bye = s.gone.includes(g);
              return (
                <Wire
                  key={`wire-${g}`}
                  from={{ x: guest(g).x, y: guest(g).y + foot }}
                  bend={[
                    { x: guest(g).x, y: mid },
                    { x: held || bye ? guest(g).x : desk.x, y: mid },
                  ]}
                  to={
                    held || bye
                      ? { x: guest(g).x, y: counter(g).y - size.h / 2 }
                      : { x: desk.x, y: deskTop }
                  }
                  tone={held ? "done" : "active"}
                  active={
                    s.data === g ||
                    s.atDesk === g ||
                    (s.now === "accept" && s.sockets.at(-1)?.guest === g)
                  }
                  broken={bye}
                  dim={bye}
                />
              );
            })}
            <Device
              key="program"
              kind="terminal"
              x={desk.x}
              y={guest("A").y}
              size={v.pick(98, 56)}
              label={ko ? "서버 프로그램" : "Server"}
              labelSize={v.pick(19, 13.5)}
              tone={s.now === "accept" ? "focus" : "active"}
              lift={s.now === "accept"}
            />
            {s.now === "accept" ? (
              <Pill
                key="accept"
                x={desk.x}
                y={v.pick(240, 196)}
                text="accept()"
                tone="focus"
                size={v.pick(20, 14)}
                mono
              />
            ) : null}
            {s.guests.map((g) => (
              <Device
                key={`guest-${g}`}
                kind="pc"
                x={guest(g).x}
                y={guest(g).y}
                size={v.pick(88, 50)}
                label={ko ? `손님 ${g}` : `Guest ${g}`}
                labelSize={v.pick(19, 13.5)}
                tone={
                  s.gone.includes(g) ? "idle" : s.atDesk === g || s.data === g ? "active" : "done"
                }
                dim={s.gone.includes(g)}
              />
            ))}
            <Block
              key="desk"
              x={desk.x}
              y={desk.y}
              w={deskSize.w}
              h={deskSize.h}
              depth={v.pick(16, 10)}
              tone={portsOn || fdOn ? "focus" : "teal"}
              lift={s.now === "desk"}
              label={ko ? "듣는 소켓" : v.narrow ? "Listening" : "Listening socket"}
              sub={fdOn ? "fd 3" : `:${PORT}`}
              mono={false}
              size={v.pick(26, 17)}
            />
            {GUESTS.map((g) => {
              const k = s.sockets.find((x) => x.guest === g);
              return k ? (
                <Block
                  key={`socket-${g}`}
                  x={counter(g).x}
                  y={counter(g).y}
                  w={size.w}
                  h={size.h}
                  depth={v.pick(14, 8)}
                  tone={portsOn || fdOn ? "focus" : "done"}
                  lift={s.now === g || (s.now === "accept" && s.sockets.at(-1)?.guest === g)}
                  label={ko ? `${g} 소켓` : v.narrow ? g : `Socket ${g}`}
                  sub={fdOn ? `fd ${k.fd}` : `:${PORT}`}
                  mono={false}
                  size={v.pick(24, 17)}
                  from={desk}
                  after={s.now === "accept" ? 0.6 : 0}
                />
              ) : (
                <Block
                  key={`empty-${g}`}
                  x={counter(g).x}
                  y={counter(g).y}
                  w={size.w}
                  h={size.h}
                  tone="ghost"
                />
              );
            })}
            {s.data ? (
              <Block
                key="data"
                x={counter(s.data).x}
                y={counter(s.data).y - size.h / 2 - v.pick(24, 18)}
                w={v.pick(92, 58)}
                h={v.pick(40, 28)}
                depth={8}
                tone="active"
                label={ko ? "데이터" : "data"}
                mono={false}
                size={v.pick(18, 13)}
                from={guest(s.data)}
                via={[
                  { x: guest(s.data).x, y: guest(s.data).y + foot },
                  { x: counter(s.data).x, y: counter(s.data).y - size.h / 2 - v.pick(24, 18) },
                ]}
              />
            ) : null}
            {s.gone.map((g) => (
              <Cross
                key={`bye-${g}`}
                x={counter(g).x}
                y={counter(g).y}
                r={v.pick(20, 14)}
                after={0.4}
              />
            ))}
          </>
        );
      }}
    </ScenePlayer>
  );
}
