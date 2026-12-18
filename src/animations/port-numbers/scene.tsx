"use client";

// 포트 번호와 세 범위 (NET-013): 지붕 아래 세 층짜리 건물. 문마다 번호가 있고, 이름은 명부에 오른 것만 있다.
import { Block, Device, Say, ScenePlayer, Zone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  DOORS,
  FLOORS,
  RANGES,
  describe,
  floorOf,
  scenarios,
  sizeOf,
  type FloorId,
} from "./frames";

export function PortNumbersScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const NAME: Record<FloorId, string> = {
    system: ko ? "시스템 포트" : "System ports",
    user: ko ? "사용자 포트" : "User ports",
    dynamic: ko ? "동적 포트" : "Dynamic ports",
  };
  const count = (n: number) => `${n.toLocaleString("en-US")}${ko ? "개" : ""}`;
  return (
    <ScenePlayer
      title={ko ? "번호 붙은 문 65,536개" : "65,536 numbered doors"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const floorY = (id: FloorId) => v.pick(436, 385) - FLOORS.indexOf(id) * v.pick(144, 132);
        const doorX = (i: number) => v.pick(424, 62) + i * v.pick(136, 96);
        return (
          <>
            <Block
              key="roof"
              x={v.cx}
              y={v.pick(58, 34)}
              w={v.pick(560, 300)}
              h={v.pick(48, 34)}
              tone={s.counted ? (s.sum || !s.floors ? "focus" : "dark") : "dark"}
              lift={s.sum || (s.counted && !s.floors)}
              label={
                s.counted
                  ? ko
                    ? "0 ~ 65535, 모두 65,536개"
                    : "0 to 65535: 65,536 ports"
                  : ko
                    ? "컴퓨터 한 대"
                    : "One computer"
              }
              mono={false}
              size={v.pick(24, 17)}
            />
            {FLOORS.map((id) => {
              const y = floorY(id);
              const on = s.look === id;
              const lit = on || s.sum;
              return [
                <Zone
                  key={`zone-${id}`}
                  x={v.cx}
                  y={y}
                  w={v.pick(800, 376)}
                  h={v.pick(132, 124)}
                  on={on}
                />,
                s.floors ? (
                  <Say
                    key={`name-${id}`}
                    x={v.pick(108, 24)}
                    y={y - v.pick(34, 44)}
                    text={NAME[id]}
                    size={v.pick(22, 15)}
                    tone={on ? "focus" : undefined}
                    anchor="start"
                  />
                ) : null,
                s.floors ? (
                  <Say
                    key={`range-${id}`}
                    x={v.pick(108, 376)}
                    y={y - v.pick(0, 44)}
                    text={`${RANGES[id].from} ~ ${RANGES[id].to}`}
                    size={v.pick(21, 14)}
                    mono
                    anchor={v.pick("start", "end")}
                  />
                ) : null,
                s.sum || (s.floors && s.open.includes(id)) ? (
                  <Say
                    key={`count-${id}`}
                    x={v.pick(108, 347)}
                    y={y + v.pick(34, 46)}
                    text={count(sizeOf(id))}
                    size={v.pick(s.sum ? 24 : 18, s.sum ? 14 : 12.5)}
                    tone={lit ? "focus" : undefined}
                    dim={!lit}
                    anchor={v.pick("start", "middle")}
                    after={s.sum ? 1 : 0}
                  />
                ) : null,
              ];
            })}
            {DOORS.map((d) => {
              const id = floorOf(d.port);
              const i = DOORS.filter((o) => floorOf(o.port) === id).indexOf(d);
              const open = s.open.includes(id);
              const borrowed = s.borrowed === d.port;
              return (
                <Block
                  key={`door-${d.port}`}
                  x={doorX(i)}
                  y={floorY(id) + v.pick(2, 14)}
                  w={v.pick(118, 86)}
                  h={v.pick(92, 62)}
                  depth={v.pick(12, 8)}
                  tone={
                    !open
                      ? "ghost"
                      : borrowed
                        ? "focus"
                        : d.service === null
                          ? "idle"
                          : s.look === id
                            ? "active"
                            : "done"
                  }
                  lift={borrowed}
                  label={open ? String(d.port) : undefined}
                  sub={
                    open
                      ? (d.service ??
                        (borrowed ? (ko ? "빌림" : "borrowed") : ko ? "이름 없음" : "no name"))
                      : undefined
                  }
                  mono={open && d.service !== null}
                  size={v.pick(27, 19)}
                  after={open ? i * 0.4 : 0}
                />
              );
            })}
            {s.locked ? (
              <Device
                key="lock"
                kind="lock"
                x={v.pick(822, 347)}
                y={floorY("system") + v.pick(0, 4)}
                size={v.pick(72, 40)}
                tone={s.look === "system" ? "focus" : "idle"}
                lift={s.look === "system"}
              />
            ) : null}
            {s.look === "user" || s.open.includes("user") ? (
              <Device
                key="register"
                kind="doc"
                x={v.pick(822, 347)}
                y={floorY("user") + v.pick(0, 4)}
                size={v.pick(74, 42)}
                tone={s.look === "user" ? "focus" : "idle"}
                lift={s.look === "user" && !s.open.includes("user")}
              />
            ) : null}
            {s.borrowed || s.sum ? (
              <Device
                key="clock"
                kind="clock"
                x={v.pick(822, 347)}
                y={floorY("dynamic") + v.pick(0, 4)}
                size={v.pick(70, 40)}
                tone={s.borrowed ? "focus" : "idle"}
                minutes={s.borrowed ? 20 : 45}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
