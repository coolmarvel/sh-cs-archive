"use client";

// 트랜잭션 둘 사이에 데이터베이스를 놓는 배치 (DB-004). 넓은 화면은 왼쪽부터, 좁은 화면은 위부터 T1, 데이터베이스, T2 다.
import { Zone } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";

export type Seat = "T1" | "db" | "T2";
const SEATS: readonly Seat[] = ["T1", "db", "T2"];

/** 구역 셋의 가운데와 크기. dy 는 위아래로 옮길 만큼, h 는 높이 */
export function seats(v: StageView, h = v.pick(290, 134)) {
  const w = v.pick(262, 376);
  const at = (seat: Seat) => {
    const i = SEATS.indexOf(seat) - 1;
    return v.narrow ? { x: v.cx, y: v.cy + i * (h + 11) } : { x: v.cx + i * (w + 32), y: v.cy };
  };
  return { w, h, at, top: (seat: Seat) => at(seat).y - h / 2 };
}

/** 구역 셋을 그린다. 켜진 구역이 이번 단계에 움직인 쪽이다 */
export function drawSeats(
  v: StageView,
  names: Readonly<Record<Seat, string>>,
  on: Partial<Record<Seat, Tone>>,
  h?: number,
) {
  const s = seats(v, h);
  return SEATS.map((seat) => (
    <Zone
      key={`zone-${seat}`}
      x={s.at(seat).x}
      y={s.at(seat).y}
      w={s.w}
      h={s.h}
      label={names[seat]}
      on={on[seat] !== undefined}
      tone={on[seat] ?? "idle"}
      size={v.pick(17, 12.5)}
    />
  ));
}
