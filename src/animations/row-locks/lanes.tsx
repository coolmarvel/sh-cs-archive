"use client";

// 잠금이 걸리는 물건(줄이나 표)마다 칸 하나 (DB-006). 왼쪽이 물건, 가운데가 붙든 쪽, 오른쪽이 기다리는 줄이다.
// 좁은 화면에서는 기다리는 줄이 아래로 내려간다. 잠금 묶음의 장면들이 함께 쓴다.
import { Block, Pill, Say, Zone } from "@/components/stage";
import type { Point, StageView, Tone } from "@/components/stage";

/** 트랜잭션 하나. 같은 id 는 자리가 바뀌면 이어서 움직인다 */
export interface Token {
  id: string;
  label: string;
  sub?: string;
  tone: Tone;
  lift?: boolean;
}

export interface Lane {
  key: string;
  item: { label: string; sub?: string; tone: Tone; lift?: boolean };
  holders: readonly Token[];
  waiters: readonly Token[];
  /** 알약 하나: 물건 아래(붙들지 않고 읽는 쪽)나 붙든 자리 아래(끝난 쪽)에 */
  note?: { text: string; tone: Tone; at: "item" | "held" };
}

export interface LaneShape {
  /** 함께 쥘 수 있는 자리의 수. 빈 자리는 점선이다 */
  seats: number;
  /** 줄을 설 수 있는 자리의 수 */
  line: number;
  /** 좁은 화면에서 줄 이름을 왼쪽에 둔다: 알약이 붙든 자리 아래에 올 때 */
  lineNameLeft?: boolean;
  /** 붙든 자리와 줄 자리의 이름 */
  names?: { held: string; line: string };
}

interface Layout {
  zone: { x: number; w: number; h: number };
  y: (i: number) => number;
  item: { dx: number; dy: number; w: number; h: number };
  held: { w: number; h: number; at: (i: number, n: number) => Point };
  line: { w: number; h: number; at: (i: number, n: number) => Point };
  heldLabel: Point;
  lineLabel: Point;
  note: Readonly<Record<"item" | "held", Point>>;
}

/** 칸의 크기와 자리. n 은 칸의 수이고 자리는 칸 가운데를 0 으로 본다 */
export function laneLayout(v: StageView, n: number, shape: LaneShape): Layout {
  const one = n === 1;
  const w = v.pick(888, 384);
  const h = v.pick(one ? 300 : 196, one ? 300 : 210);
  const gap = v.pick(22, 14);
  const row = v.pick(8, one ? -58 : -34);
  const tall = v.pick(one ? 108 : 72, one ? 76 : 54);
  const itemW = v.pick(168, 122);
  const spots = (from: number, to: number, count: number, space: number) => {
    const each = (to - from - space * (count - 1)) / count;
    return { each, at: (i: number) => from + each / 2 + i * (each + space) };
  };
  const left = -w / 2;
  const held = v.narrow
    ? spots(left + itemW + 42, -left - 26, shape.seats, 14)
    : spots(left + itemW + 78, left + itemW + 78 + 282, shape.seats, 22);
  const line = v.narrow
    ? spots(left + 14, -left - 24, shape.line, 16)
    : spots(left + itemW + 78 + 282 + 44, -left - 34, shape.line, 20);
  const lineY = v.pick(row, one ? 84 : 66);
  const lineTall = v.pick(tall, one ? 66 : 48);
  const under = row + tall / 2 + v.pick(one ? 36 : 28, 20);
  return {
    zone: { x: v.cx, w, h },
    y: (i) => v.cy + (i - (n - 1) / 2) * (h + gap),
    item: { dx: left + itemW / 2 + v.pick(26, 14), dy: row, w: itemW, h: tall },
    held: { w: held.each, h: tall, at: (i) => ({ x: held.at(i), y: row }) },
    line: { w: line.each, h: lineTall, at: (i) => ({ x: line.at(i), y: lineY }) },
    heldLabel: {
      x: (held.at(0) + held.at(shape.seats - 1)) / 2,
      y: row - tall / 2 - v.pick(34, 25),
    },
    lineLabel: {
      x: v.narrow && shape.lineNameLeft ? line.at(0) : (line.at(0) + line.at(shape.line - 1)) / 2,
      y: lineY - lineTall / 2 - v.pick(34, 25),
    },
    note: {
      item: { x: left + itemW / 2 + v.pick(26, 14), y: under },
      held: { x: (held.at(0) + held.at(shape.seats - 1)) / 2, y: under },
    },
  };
}

export function drawLanes(v: StageView, lanes: readonly Lane[], shape: LaneShape, ko: boolean) {
  const L = laneLayout(v, lanes.length, shape);
  const names = shape.names ?? {
    held: ko ? "붙든 쪽" : "holding",
    line: ko ? "기다리는 줄" : "waiting line",
  };
  const small = v.pick(lanes.length > 1 ? 16 : 18, lanes.length > 1 ? 12 : 13);
  return lanes.map((lane, i) => {
    const y = L.y(i);
    const at = (p: Point): Point => ({ x: v.cx + p.x, y: y + p.y });
    const slot = (kind: "held" | "line", k: number) => {
      const p = at(L[kind].at(k, 0));
      return (
        <Block
          key={`${kind}-${lane.key}-${k}`}
          x={p.x}
          y={p.y}
          w={L[kind].w}
          h={L[kind].h}
          tone="ghost"
        />
      );
    };
    const token = (kind: "held" | "line", t: Token, k: number) => {
      const p = at(L[kind].at(k, 0));
      return (
        <Block
          key={`token-${t.id}`}
          x={p.x}
          y={p.y}
          w={L[kind].w}
          h={L[kind].h}
          size={v.pick(lanes.length > 1 ? 24 : 28, lanes.length > 1 ? 17 : 19)}
          mono={false}
          tone={t.tone}
          lift={t.lift}
          label={t.label}
          sub={t.sub}
        />
      );
    };
    const item = at({ x: L.item.dx, y: L.item.dy });
    return [
      <Zone key={`lane-${lane.key}`} x={L.zone.x} y={y} w={L.zone.w} h={L.zone.h} />,
      <Say key={`held-name-${lane.key}`} {...at(L.heldLabel)} size={small} text={names.held} />,
      <Say key={`line-name-${lane.key}`} {...at(L.lineLabel)} size={small} text={names.line} />,
      Array.from({ length: shape.seats }, (_, k) => (lane.holders[k] ? null : slot("held", k))),
      Array.from({ length: shape.line }, (_, k) => (lane.waiters[k] ? null : slot("line", k))),
      <Block
        key={`item-${lane.key}`}
        x={item.x}
        y={item.y}
        w={L.item.w}
        h={L.item.h}
        size={v.pick(28, 19)}
        tone={lane.item.tone}
        lift={lane.item.lift}
        label={lane.item.label}
        sub={lane.item.sub}
      />,
      lane.holders.map((t, k) => token("held", t, k)),
      lane.waiters.map((t, k) => token("line", t, k)),
      lane.note ? (
        <Pill
          key={`note-${lane.key}-${lane.note.text}`}
          {...at(L.note[lane.note.at])}
          size={small}
          tone={lane.note.tone}
          text={lane.note.text}
        />
      ) : null,
    ];
  });
}
