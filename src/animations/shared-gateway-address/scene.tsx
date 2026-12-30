"use client";

// 게이트웨이 둘이 주소 하나를 (NET-021): 초록 라우터가 지금 대표다. 주황은 PC 의 패킷, 보라는 라우터끼리의 알림, 빨강은 받을 이가 없는 패킷이다.
import { Board, scene, type StageView } from "@/components/stage";
import {
  OWN,
  PRIORITY,
  SHARED,
  describe,
  scenarios,
  type GatewayState,
  type Router,
} from "./frames";
import { Lan } from "./lan";

function draw(s: GatewayState, v: StageView, ko: boolean) {
  const note = (r: Router) => {
    if (!s.shared) return r === "R1" ? OWN.ip : "10.1.0.3";
    if (s.down === r) return ko ? "꺼짐" : "down";
    if (s.word?.kind === "quit" && s.word.from === r) return ko ? "그만둠" : "leaving";
    const role = s.active.includes(r) ? (ko ? "대표" : "active") : ko ? "예비" : "backup";
    return `${role} ${PRIORITY[r]}`;
  };
  const words = {
    alive: (r: Router) => (ko ? `알림 ${PRIORITY[r]}` : `alive ${PRIORITY[r]}`),
    quit: () => (ko ? "알림 0" : "alive 0"),
    here: () => (ko ? "여기 있음" : "I am here"),
  };
  const gate = s.shared ? SHARED : OWN;
  const size = v.pick(17, 12.5);
  const wide = v.pick([140, 220], [110, 170]);
  const lost = s.active.length === 0 && !s.shared;
  return (
    <>
      <Lan
        key="lan"
        v={v}
        ko={ko}
        notes={{ R1: note("R1"), R2: note("R2") }}
        active={s.active}
        down={s.down}
        split
        packet={s.packet ? { by: s.packet.by, end: s.packet.out ? "out" : "lost" } : null}
        word={
          s.word
            ? {
                from: s.word.from,
                text: words[s.word.kind](s.word.from),
                tone: s.word.kind === "here" ? "teal" : "violet",
              }
            : null
        }
        wait={
          s.wait
            ? {
                who: s.wait.who,
                text: ko
                  ? `${s.wait.who} 가 기다린 시간 ${s.wait.gone}초`
                  : `${s.wait.who} has waited ${s.wait.gone} s`,
                value: s.wait.gone / s.wait.limit,
              }
            : null
        }
      />
      <Board
        key="pc-table"
        x={v.pick(250, 200)}
        y={v.pick(452, 300)}
        size={size}
        title={ko ? "PC 의 표" : "The PC's table"}
        cols={[
          { label: ko ? "게이트웨이" : "gateway", w: wide[0] },
          { label: "MAC", w: wide[1] },
        ]}
        rows={[
          {
            key: gate.ip,
            cells: [gate.ip, gate.mac],
            tone: s.done ? "done" : "idle",
            dim: lost,
          },
        ]}
      />
      <Board
        key="switch-table"
        x={v.pick(710, 200)}
        y={v.pick(452, 388)}
        size={size}
        title={ko ? "PC 쪽 스위치의 표" : "The table of the PC's switch"}
        cols={[
          { label: "MAC", w: wide[1] },
          { label: ko ? "자리" : "port", w: wide[0] },
        ]}
        rows={[
          {
            key: gate.mac,
            cells: [gate.mac, ko ? `${s.port} 쪽` : `to ${s.port}`],
            tone: s.word?.kind === "here" ? "teal" : "idle",
            lift: s.word?.kind === "here",
            dim: lost,
          },
        ]}
      />
    </>
  );
}

export default scene(
  { ko: "게이트웨이 둘이 주소 하나를 함께 쓰기", en: "Two gateways sharing one address" },
  { scenarios, describe },
  draw,
);
