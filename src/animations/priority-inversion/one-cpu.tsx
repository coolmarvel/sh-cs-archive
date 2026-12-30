"use client";

// CPU 하나에서 잠금을 두고 다투는 스레드(우선순위 역전, 스핀락)의 배치. 위에서부터 시간 줄, 알약 줄, 방(CPU, 준비, 기다림, 끝남).
// 잠금은 보라 알약 하나로, 쥔 스레드 아래에 붙어 다닌다.
import {
  Chips,
  Say,
  Seats,
  Timeline,
  timelineHeight,
  type Chip,
  type Lane,
  type SeatRoom,
  type StageView,
} from "@/components/stage";

export function OneCpu({
  v,
  title,
  lanes,
  marks,
  now,
  chips,
  rooms,
  lock,
}: {
  v: StageView;
  /** 시간 줄 위의 한 마디 */
  title?: string;
  lanes: readonly Lane[];
  marks: readonly number[];
  now: number | null;
  chips: readonly Chip[];
  rooms: readonly SeatRoom[];
  /** 잠금을 쥔 스레드와 알약의 글 */
  lock: { holder: string | null; label: string };
}) {
  const small = v.pick(16, 12.5);
  const chip = v.pick(16, 12.5);
  const gap = v.pick(22, 14);
  const h = v.pick(150, 106);
  const head = title ? small * 1.2 + v.pick(12, 8) : 0;
  const line = timelineHeight(v, lanes.length);
  const top = (v.h - head - line - gap * 2 - chip * 1.75 - h) / 2;
  const chipY = top + head + line + gap + chip * 0.875;
  return (
    <>
      {title ? <Say key="title" x={v.cx} y={top + small * 0.6} text={title} size={small} /> : null}
      <Timeline top={top + head} cell={[52, 25]} blank="-" lanes={lanes} marks={marks} now={now} />
      <Chips y={chipY} size={chip} items={chips} />
      <Seats
        y={chipY + chip * 0.875 + gap + h / 2}
        h={h}
        rooms={rooms}
        tag={{ on: lock.holder, text: lock.label, tone: "violet" }}
      />
    </>
  );
}
