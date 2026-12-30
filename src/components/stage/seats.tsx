"use client";

// 방 한 줄: 이름 붙은 방(CPU, 준비 큐, 끝남)을 나란히 세우고 그 안에 상자를 고르게 앉힌다. 같은 상자는 방을 옮겨 다닌다.
//   <Seats y={300} h={110} rooms={[
//     { id: "cpu", label: "CPU", w: [140, 72], tone: "active", on: true, boxes: [{ id: "A", label: "A", tone: "active", lift: true }] },
//     { id: "ready", label: "준비", w: [200, 100], seats: 3, boxes },
//   ]} />
import type { ReactNode } from "react";
import { Block, Pill, Zone, type BlockProps } from "./actors";
import type { Tone } from "./tone";
import { WIDE_VIEW, type StageView } from "./view";

export interface Seat extends Pick<BlockProps, "label" | "sub" | "tone" | "lift"> {
  /** 방을 옮겨도 같은 이름 */
  id: string;
}

export interface SeatRoom {
  id: string;
  label: string;
  tone?: Tone;
  on?: boolean;
  /** 폭: 넓은 화면, 좁은 화면 */
  w: readonly [number, number];
  /** 한 번에 가장 많이 앉는 상자의 수. 폭이 모자라면 방을 넓힌다 */
  seats?: number;
  boxes: readonly Seat[];
}

export function Seats(
  {
    rooms,
    y,
    h,
    tag,
  }: {
    rooms: readonly SeatRoom[];
    /** 줄의 가운데와 높이 */
    y: number;
    h: number;
    /** 상자 하나의 밑에 붙어 다니는 알약: 잠금을 쥔 스레드. 아무도 없으면 on 은 null */
    tag?: { on: string | null; text: string; tone: Tone };
  },
  v: StageView = WIDE_VIEW,
): ReactNode {
  const size = v.pick(17, 12.5);
  const chip = v.pick(15, 12);
  const near = v.pick(10, 5);
  const strip = v.pick(34, 23);
  const tail = tag ? chip * 1.75 + v.pick(6, 4) : 0;
  const free = h - strip - v.pick(13, 7) - tail;
  const box = { w: v.pick(54, 33), h: Math.min(v.pick(60, 40), free) };
  const boxY = y - h / 2 + strip + free / 2;

  const fit = (n: number) => n * box.w + (n - 1) * near + v.pick(34, 12);
  const widths = rooms.map(({ w, seats = 1 }) => Math.max(v.pick(...w), fit(seats)));
  const sum = widths.reduce((a, b) => a + b, 0);
  const between = Math.min(v.pick(32, 8), (v.pick(880, 376) - sum) / Math.max(1, rooms.length - 1));
  let left = v.cx - (sum + between * (rooms.length - 1)) / 2;
  const centers = widths.map((w) => {
    const x = left + w / 2;
    left += w + between;
    return x;
  });
  const boxes = rooms.flatMap((room, i) =>
    room.boxes.map((one, k) => ({
      ...one,
      x: centers[i] + (k - (room.boxes.length - 1) / 2) * (box.w + near),
    })),
  );
  const held = tag && boxes.find(({ id }) => id === tag.on);

  return (
    <>
      {rooms.map(({ id, label, tone, on }, i) => (
        <Zone
          key={`room-${id}`}
          x={centers[i]}
          y={y}
          w={widths[i]}
          h={h}
          label={label}
          tone={tone}
          on={on}
        />
      ))}
      {boxes.map(({ id, ...one }) => (
        <Block
          key={`seat-${id}`}
          y={boxY}
          w={box.w}
          h={box.h}
          size={one.sub ? size : v.pick(20, 14)}
          {...one}
        />
      ))}
      {held ? (
        <Pill
          key="tag"
          x={held.x}
          y={boxY + box.h / 2 + tail - (chip * 1.75) / 2}
          text={tag.text}
          tone={tag.tone}
          size={chip}
        />
      ) : null}
    </>
  );
}
