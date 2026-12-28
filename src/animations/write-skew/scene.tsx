"use client";

// 쓰기 스큐 (DB-004). 당직 두 명의 그림은 oncall-scene.tsx, 회의실 예약은 여기서 같은 자리에 그린다.
// 회의실의 색: 초록이 확정된 예약, 회색이 세어 둔 수, 보라가 확정 전에 넣은 줄, 주황이 방금 센 수와 방금 확정한 예약과 화살표와 먼저 넣은 쪽,
// 빨강이 기다림과 오류, 점선이 빈 칸이다.
import { Block, Pill, ScenePlayer, Wire } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawSeats, seats } from "../transaction-all-or-nothing/trio";
import { describe, scenarios, type RoomState } from "./frames";
import { drawCall, flow, places } from "./oncall-scene";
import type { Who } from "./oncall";

function drawRoom(s: RoomState, v: StageView, ko: boolean) {
  const at = places(v);
  const guest = (w: Who) => (w === "T1" ? (ko ? "민지" : "Mia") : ko ? "준호" : "Jon");
  const ten = v.pick({ x: v.cx, y: v.cy - 23 }, { x: at.row(0).x, y: seats(v).at("db").y + 12 });
  const committing = s.did === "commit";
  const side = (w: Who) => {
    const d = s.sides[w];
    const now = s.actor === w;
    const fresh = now && s.did === "count";
    const sent = !["idle", "counted"].includes(d.phase);
    const over = d.phase === "done" || d.phase === "failed";
    return [
      <Block
        key={`count-${w}`}
        x={at.count(w).x}
        y={at.count(w).y}
        w={at.w}
        h={at.h}
        size={at.size}
        mono={false}
        tone={d.count === null ? "ghost" : fresh ? "focus" : "idle"}
        lift={fresh}
        dim={over}
        label={
          d.count === null
            ? ko
              ? "센 예약"
              : "count"
            : ko
              ? `센 예약 ${d.count}건`
              : `counted ${d.count}`
        }
      />,
      <Block
        key={`change-${w}`}
        x={at.change(w).x}
        y={at.change(w).y}
        w={at.w}
        h={at.h}
        size={at.size}
        mono={false}
        tone={
          !sent
            ? "ghost"
            : d.phase === "draft"
              ? "violet"
              : d.phase === "failed"
                ? "danger"
                : "idle"
        }
        lift={now && s.did === "write"}
        dim={d.phase === "done"}
        label={sent ? (ko ? `10시 ${guest(w)}` : `10:00 ${guest(w)}`) : ko ? "넣을 줄" : "new row"}
      />,
      d.phase === "failed" || (d.phase === "wait" && !committing) ? (
        <Pill
          key={`note-${w}-${d.phase}`}
          x={at.note(w).x}
          y={at.note(w).y}
          size={at.small}
          tone="danger"
          text={
            d.phase === "wait" ? (ko ? "기다린다" : "waits") : ko ? "오류 23505" : "error 23505"
          }
        />
      ) : null,
    ];
  };
  const wire =
    s.actor === null || s.sides[s.actor].phase === "wait"
      ? null
      : s.did === "count"
        ? flow(v, s.actor, "read", ten)
        : committing
          ? flow(v, s.actor, "write", ten)
          : null;
  const first = s.sides.T1.phase === "draft";
  return (
    <>
      {drawSeats(
        v,
        {
          T1: ko ? "T1: 민지의 예약" : "T1 books for Mia",
          db: ko ? "데이터베이스: 예약표" : "Database: bookings",
          T2: ko ? "T2: 준호의 예약" : "T2 books for Jon",
        },
        s.actor ? { [s.actor]: "active" } : {},
      )}
      <Block
        key={`ten-${s.booked ?? "free"}`}
        x={ten.x}
        y={ten.y}
        w={at.w}
        h={at.h}
        size={at.size}
        mono={false}
        tone={s.booked === null ? "ghost" : committing ? "focus" : "done"}
        lift={committing}
        label={
          s.booked === null
            ? ko
              ? "10시 빈 칸"
              : "10:00 free"
            : ko
              ? `10시 ${guest(s.booked)}`
              : `10:00 ${guest(s.booked)}`
        }
      />
      {side("T1")}
      {side("T2")}
      {first ? (
        <Pill
          key="first"
          x={at.db.x}
          y={at.db.y}
          size={at.small}
          tone="focus"
          text={ko ? "T1 이 먼저 넣음" : "T1 was first"}
        />
      ) : null}
      {s.sides.T2.phase === "failed" ? (
        <Pill
          key="result"
          x={at.db.x}
          y={at.db.y}
          size={at.small}
          tone="done"
          text={ko ? "예약 1건" : "1 booking"}
        />
      ) : null}
      {wire ? (
        <Wire
          key={`${s.actor}-${s.did}`}
          from={wire.from}
          bend={wire.bend}
          to={wire.to}
          tone="focus"
          active
          arrow
        />
      ) : null}
    </>
  );
}

export function WriteSkewScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "저마다 지킨 규칙이 함께 깨진다" : "Each keeps the rule, together they break it"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "call" ? drawCall(s.call, v, ko) : drawRoom(s.room, v, ko))}
    </ScenePlayer>
  );
}
