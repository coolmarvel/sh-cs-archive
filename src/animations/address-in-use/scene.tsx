"use client";

// Address already in use (NET-013): 아래가 8080번 포트의 두 자리, 위가 서버 프로그램들이다.
// 주소를 적은 명패가 내려와 앉는다. 0.0.0.0 명패는 두 자리를 합친 폭이라 하나라도 차 있으면 앉을 수 없다.
import { Block, Cross, Device, Pill, Say, ScenePlayer, Zone, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { PID, SEATS, describe, scenarios, type ServerId, type Want } from "./frames";

const TONE = { 1: "active", 2: "violet", 3: "teal" } as const;

export function AddressInUseScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "한 자리에 듣는 소켓 하나" : "One listening socket per seat"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const server = (id: ServerId): Point => ({
          x: v.pick(200, 70) + (id - 1) * v.pick(280, 130),
          y: v.pick(98, 62),
        });
        const seat = v.pick({ w: 300, h: 92, y: 380 }, { w: 168, h: 74, y: 324 });
        const seatX = (want: Want) =>
          want === "0.0.0.0" ? v.cx : v.cx + (SEATS.indexOf(want) - 0.5) * v.pick(332, 184);
        const plateW = (want: Want) => (want === "0.0.0.0" ? v.pick(632, 352) : seat.w);
        const hover = v.pick(256, 222);
        const seated = [...new Set(s.held.map((h) => h.server))].map((id) => {
          const mine = s.held.filter((h) => h.server === id);
          const want: Want = mine.length === SEATS.length ? "0.0.0.0" : mine[0].seat;
          return { id, want, up: false };
        });
        const asking =
          s.ask && s.ask.ok !== true ? [{ id: s.ask.server, want: s.ask.want, up: true }] : [];
        return (
          <>
            <Zone
              key="port"
              x={v.cx}
              y={v.pick(400, 346)}
              w={v.pick(720, 380)}
              h={v.pick(196, 176)}
            />
            <Say
              key="port-name"
              x={v.cx}
              y={v.pick(480, 418)}
              text={ko ? "8080번 포트" : "Port 8080"}
              size={v.pick(19, 14)}
            />
            {SEATS.filter((a) => !s.held.some((h) => h.seat === a)).map((a) => (
              <Block
                key={`seat-${a}`}
                x={seatX(a)}
                y={seat.y}
                w={seat.w}
                h={seat.h}
                tone="ghost"
                label={a}
                sub={ko ? "빈 자리" : "free seat"}
                mono={false}
                size={v.pick(22, 15)}
              />
            ))}
            {s.servers.map((id) => {
              const off = s.off.includes(id);
              const asks = s.ask?.server === id;
              return (
                <Device
                  key={`server-${id}`}
                  kind="terminal"
                  x={server(id).x}
                  y={server(id).y}
                  size={v.pick(96, 56)}
                  label={
                    s.pid && id === 1
                      ? `pid ${PID}`
                      : ko
                        ? `서버 ${id}${off ? " 꺼짐" : ""}`
                        : `Server ${id}${off ? " off" : ""}`
                  }
                  labelSize={v.pick(19, 14)}
                  tone={
                    off
                      ? "idle"
                      : asks && s.ask!.ok === false
                        ? "danger"
                        : s.pid && id === 1
                          ? "focus"
                          : TONE[id]
                  }
                  dim={off}
                  lift={asks || (s.pid && id === 1)}
                />
              );
            })}
            {[...seated, ...asking].map((p) => {
              const bad = p.up && s.ask?.ok === false;
              return (
                <Block
                  key={`plate-${p.id}`}
                  x={seatX(p.want)}
                  y={p.up ? hover : seat.y}
                  w={plateW(p.want)}
                  h={p.up ? v.pick(70, 58) : seat.h}
                  depth={v.pick(12, 8)}
                  tone={bad ? "danger" : s.pid ? "focus" : TONE[p.id]}
                  lift={p.up}
                  label={p.want}
                  sub={
                    ko
                      ? `서버 ${p.id} 의 ${p.up ? "소켓" : "듣는 소켓"}`
                      : p.up
                        ? `asked by server ${p.id}`
                        : `server ${p.id} listens`
                  }
                  mono={false}
                  size={v.pick(23, 15)}
                  from={server(p.id)}
                />
              );
            })}
            {s.ask?.ok === false
              ? [
                  <Cross
                    key="no"
                    x={seatX(s.ask.want) + (s.ask.want === "0.0.0.0" ? v.pick(-166, -92) : 0)}
                    y={v.pick(313, 270)}
                    r={v.pick(20, 14)}
                    after={0.5}
                  />,
                  <Pill
                    key="error"
                    x={v.pick(646, 200)}
                    y={v.pick(s.ask.want === "0.0.0.0" ? 309 : 256, 162)}
                    text="Address already in use"
                    tone="danger"
                    size={v.pick(18, 14)}
                    after={0.8}
                  />,
                ]
              : null}
            {s.pid ? (
              <Pill
                key="ss"
                x={v.pick(480, 200)}
                y={hover}
                text="ss -tlnp"
                tone="focus"
                size={v.pick(22, 15)}
                mono
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
