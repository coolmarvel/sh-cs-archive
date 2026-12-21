"use client";

// 전송 계층 (NET-003): 컴퓨터 한 대가 문 셋 달린 건물이다. 패킷은 세 조각(IP 주소, 포트, 데이터)이 붙어 오고,
// IP 조각은 문 앞에서 할 일을 마치고 떨어진다. 포트 조각이 갈래길 하나를 켠다.
import { Block, Device, Say, ScenePlayer, Wire, Zone, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { MACHINE_IP, PROGRAMS, describe, scenarios, type ProgramId } from "./frames";

export function TransportLayerScene() {
  const ko = useLocale() === "ko";
  const NAME: Record<ProgramId, string> = {
    chat: ko ? "채팅 서버" : "Chat server",
    web: ko ? "웹 서버" : "Web server",
    dns: ko ? "DNS 서버" : "DNS server",
  };
  return (
    <ScenePlayer
      title={ko ? "포트가 프로그램을 찾는다" : "The port finds the program"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const p = s.packet;
        const last = p ? null : (s.got.at(-1) ?? null);
        const net = v.pick({ x: 138, y: 292 }, { x: 62, y: 50 });
        const desk = v.pick({ x: 478, y: 292 }, { x: 200, y: 206 });
        const deskTop = desk.y - v.pick(44, 24);
        const program = (id: ProgramId): Point => {
          const i = PROGRAMS.findIndex((q) => q.id === id);
          return v.pick({ x: 776, y: 162 + i * 130 }, { x: 78 + i * 122, y: 372 });
        };
        const w = v.pick({ ip: 148, port: 92, data: 72 }, { ip: 106, port: 72, data: 54 });
        const h = v.pick(64, 44);
        // 세 조각의 가운데 자리. 전송 계층 위에서는 IP 조각 없이 둘만 남는다
        const door = v.pick({ x: 204, y: 166 }, { x: 254, y: 50 });
        const on = { x: desk.x, y: deskTop - h / 2 };
        const full = w.ip + w.port + w.data;
        const spot = (part: "ip" | "port" | "data"): Point => {
          if (p?.at === "door") {
            const left = door.x - full / 2;
            const x = { ip: w.ip / 2, port: w.ip + w.port / 2, data: w.ip + w.port + w.data / 2 };
            return { x: left + x[part], y: door.y };
          }
          const left = on.x - (w.port + w.data) / 2;
          return { x: left + (part === "port" ? w.port / 2 : w.port + w.data / 2), y: on.y };
        };
        const tray = (id: ProgramId): Point => {
          const at = program(id);
          return v.pick({ x: at.x + 76, y: at.y }, { x: at.x, y: at.y + 36 });
        };
        const tone = p?.proto === "UDP" ? "violet" : "active";
        return (
          <>
            <Wire
              key="w-in"
              from={net}
              to={desk}
              bend={v.narrow ? [{ x: net.x, y: desk.y }] : undefined}
              active={p?.at === "door" || s.ask}
            />
            <Zone
              key="machine"
              x={v.pick(647, 200)}
              y={v.pick(272, 270)}
              w={v.pick(546, 376)}
              h={v.pick(452, 344)}
              label={`${ko ? "컴퓨터" : "Computer"} ${MACHINE_IP}`}
              size={v.pick(18, 14)}
              on={p?.at === "door"}
            />
            {PROGRAMS.map(({ id }) => {
              const at = program(id);
              return (
                <Wire
                  key={`w-${id}`}
                  from={v.pick({ x: desk.x + 80, y: desk.y }, { x: desk.x, y: desk.y + 23 })}
                  to={v.pick({ x: at.x - 114, y: at.y }, { x: at.x, y: at.y - 52 })}
                  tone={s.ask ? "danger" : "done"}
                  broken={s.ask}
                  active={s.done || s.found === id || last === id}
                />
              );
            })}
            <Device
              key="net"
              kind="cloud"
              x={net.x}
              y={net.y}
              size={v.pick(150, 78)}
              label={v.narrow ? undefined : ko ? "인터넷" : "Internet"}
              labelSize={18}
              tone="idle"
            />
            <Block
              key="desk"
              x={desk.x}
              y={desk.y}
              w={v.pick(170, 156)}
              h={v.pick(88, 48)}
              tone="dark"
              label={ko ? "전송 계층" : "Transport layer"}
              mono={false}
              size={v.pick(21, 16)}
              lift={p?.at === "desk"}
            />
            {PROGRAMS.map(({ id, proto, port }) => {
              const at = program(id);
              const lit = s.found === id || last === id || s.done || s.known;
              return (
                <Block
                  key={id}
                  x={at.x}
                  y={at.y}
                  w={v.pick(228, 110)}
                  h={v.pick(94, 108)}
                  depth={v.pick(14, 9)}
                  tone={
                    s.done || last === id
                      ? "done"
                      : s.known && id !== "chat"
                        ? "active"
                        : lit
                          ? "focus"
                          : "dark"
                  }
                  lift={lit}
                  label={NAME[id]}
                  sub={`${proto} ${port}`}
                  mono={false}
                  size={v.pick(22, 16)}
                  align={v.pick("left", "center")}
                  labelAt={v.pick("center", "top")}
                />
              );
            })}
            {s.ask
              ? PROGRAMS.map(({ id }) => {
                  const at = program(id);
                  return (
                    <Say
                      key={`ask-${id}`}
                      x={v.pick((desk.x + at.x) / 2 - 12, at.x + (id === "web" ? 14 : 0))}
                      y={v.pick((desk.y + at.y) / 2 - 26, id === "web" ? 276 : 290)}
                      text="?"
                      size={v.pick(40, 26)}
                      tone="danger"
                      after={1}
                    />
                  );
                })
              : null}
            {s.got.map((id) => {
              const n = s.got.indexOf(id) + 1;
              return (
                <Block
                  key={`data-${n}`}
                  x={tray(id).x}
                  y={tray(id).y}
                  w={v.pick(62, 48)}
                  h={v.pick(46, 27)}
                  depth={7}
                  tone={id === "dns" ? "violet" : "active"}
                  label={ko ? "데이터" : "data"}
                  mono={false}
                  size={v.pick(17, 13)}
                  dim={!s.done && last !== id}
                />
              );
            })}
            {p?.at === "door" ? (
              <Block
                key={`ip-${p.n}`}
                x={spot("ip").x}
                y={spot("ip").y}
                w={w.ip}
                h={h}
                tone="teal"
                label={MACHINE_IP}
                sub={ko ? "도착 주소" : "to address"}
                size={v.pick(17, 12)}
                from={net}
              />
            ) : null}
            {p ? (
              <Block
                key={`port-${p.n}`}
                x={spot("port").x}
                y={spot("port").y}
                w={w.port}
                h={h}
                tone={s.found ? "focus" : s.ask ? "idle" : tone}
                label={s.ask ? "?" : String(p.port)}
                sub={ko ? "도착 포트" : `${p.proto} port`}
                size={v.pick(26, 18)}
                lift={s.found !== null || s.ask}
                from={net}
              />
            ) : null}
            {p ? (
              <Block
                key={`data-${p.n}`}
                x={spot("data").x}
                y={spot("data").y}
                w={w.data}
                h={h}
                tone={tone}
                label={ko ? "데이터" : "data"}
                mono={false}
                size={v.pick(17, 13)}
                from={net}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
