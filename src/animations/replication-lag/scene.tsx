"use client";

// 맨 위가 주 서버의 로그, 그 아래 네 줄이 로그가 어디까지 갔는지다. 보냄은 주 서버가 아는 것이고, 나머지 셋은 대기 서버가 알려 온다.
// 막대의 색: 로그의 끝까지 갔으면 초록, 뒤처졌으면 주황, 이번에 움직였으면 파랑 (DB-008).
import {
  Block,
  Cross,
  Gauge,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  PLACES,
  VALUES,
  behind,
  describe,
  positionOf,
  scenarios,
  type LagState,
  type Place,
} from "./frames";

const SLOTS = VALUES.length - 1;
const NAMES: Record<Place, [string, string]> = {
  sent: ["보냄", "sent"],
  write: ["씀", "written"],
  flush: ["내림", "flushed"],
  replay: ["다시 함", "replayed"],
};

function draw(s: LagState, v: StageView, ko: boolean) {
  const left = v.pick(220, 96);
  const right = v.pick(800, 334);
  const step = (right - left) / SLOTS;
  const zone = {
    primary: { y: v.pick(135, 107), h: v.pick(190, 178) },
    standby: { y: v.pick(382, 335), h: v.pick(236, 226) },
  };
  const tape = v.pick(118, 90);
  const rowY: Record<Place, number> = {
    sent: v.pick(202, 172),
    write: v.pick(318, 270),
    flush: v.pick(364, 308),
    replay: v.pick(410, 346),
  };
  const names = { x: v.pick(130, 48), size: v.pick(20, 13) };
  const tone = (p: Place): Tone =>
    s.moved.includes(p) ? "active" : s.at[p] === s.end ? "done" : "focus";
  const waits = s.blocked === "network" ? "sent" : "flush";
  return [
    <Zone
      key="primary"
      x={v.cx}
      y={zone.primary.y}
      w={v.pick(880, 376)}
      h={zone.primary.h}
      size={v.pick(18, 13)}
      on={s.down}
      tone={s.down ? "danger" : undefined}
      label={`${ko ? "주 서버" : "primary"}${s.down ? (ko ? ": 꺼짐" : ": off") : ""}`}
    />,
    <Zone
      key="standby"
      x={v.cx}
      y={zone.standby.y}
      w={v.pick(880, 376)}
      h={zone.standby.h}
      size={v.pick(18, 13)}
      label={ko ? "대기 서버" : "standby"}
    />,
    <Say key="log-name" x={names.x} y={tape} size={names.size} text={ko ? "로그" : "log"} />,
    <Shelf
      key="shelf"
      x={(left + right) / 2}
      y={tape + v.pick(30, 24)}
      w={right - left + v.pick(16, 10)}
    />,
    ...VALUES.slice(1, s.end + 1).map((value, i) => (
      <Block
        key={`commit-${i}`}
        x={left + step * (i + 0.5)}
        y={tape}
        w={step - v.pick(12, 7)}
        h={v.pick(50, 40)}
        depth={v.pick(9, 5)}
        size={v.pick(22, 14)}
        tone={i < s.at.replay ? "done" : "focus"}
        label={`A=${value}`}
      />
    )),
    <Say
      key="end"
      x={v.pick(866, 360)}
      y={tape}
      size={v.pick(22, 13)}
      mono
      text={String(positionOf(s.end))}
    />,
    ...PLACES.flatMap((p) => [
      <Say
        key={`name-${p}`}
        x={names.x}
        y={rowY[p]}
        size={names.size}
        text={NAMES[p][ko ? 0 : 1]}
      />,
      <Gauge
        key={`bar-${p}`}
        x={(left + right) / 2}
        y={rowY[p]}
        w={right - left}
        h={v.pick(24, 18)}
        value={s.at[p] / SLOTS}
        tone={tone(p)}
      />,
      <Say
        key={`at-${p}`}
        x={v.pick(866, 360)}
        y={rowY[p]}
        size={v.pick(22, 13)}
        mono
        text={String(positionOf(s.at[p]))}
      />,
    ]),
    s.blocked ? (
      <Cross
        key="blocked"
        x={v.cx}
        y={waits === "sent" ? v.pick(247, 209) : v.pick(387, 327)}
        r={v.pick(15, 10)}
      />
    ) : null,
    <Pill
      key="read"
      x={v.pick(330, 124)}
      y={v.pick(462, 414)}
      size={v.pick(20, 13)}
      text={ko ? `읽으면 ${VALUES[s.at.replay]}` : `a read gets ${VALUES[s.at.replay]}`}
      tone={s.at.replay === s.end ? "done" : "focus"}
    />,
    <Pill
      key="behind"
      x={v.pick(640, 288)}
      y={v.pick(462, 414)}
      size={v.pick(20, 13)}
      text={ko ? `${behind(s)}바이트 뒤` : `${behind(s)} bytes behind`}
      tone={behind(s) ? "focus" : "done"}
    />,
  ];
}

export function ReplicationLagScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "로그가 지나는 네 위치" : "The four positions of the log"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
