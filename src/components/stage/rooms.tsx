"use client";

// 방 배치: 이름 붙은 방(구역) 몇 개에 상자를 놓고, 상자끼리 잇고, 맨 아래에 이 단계의 결론을 적는다.
// 자리와 폭, 글자 크기, 선이 꽂히는 곳은 모두 여기서 셈한다. 장면은 값만 넘긴다.
//   <Rooms
//     tone={s.tone}
//     verdict={s.verdict}
//     rooms={[
//       { label: "프로세스", boxes: [{ id: "fd", label: "fd 3" }] },
//       { label: "커널", boxes: [{ id: "file", label: "#13", tone: "focus", lift: true }] },
//     ]}
//     links={[{ from: "fd", to: "file", tone: "focus" }]}
//   />
import type { ReactNode } from "react";
import { Block, Cross, Pointer, Wire, Zone, type BlockProps } from "./actors";
import { minText } from "./canvas";
import { levelPart, verdictPart, type Level } from "./ends";
import type { Tone } from "./tone";
import { WIDE_VIEW, fitSize, type Point, type StageView } from "./view";

export interface RoomBox extends Pick<BlockProps, "label" | "sub" | "tone" | "lift" | "dim"> {
  /** 단계가 바뀌어도 같은 이름. 선은 이 이름으로 잇는다 */
  id: string;
  /** 없어진 것: 오른쪽 위에 가위표를 찍는다 */
  gone?: boolean;
}

export interface Room {
  label?: string;
  boxes: readonly RoomBox[];
  /** 테의 색 (기본: 결론의 색) */
  tone?: Tone;
  /** 테를 켤까 (기본: 켬) */
  on?: boolean;
  /** 테 없이 낮은 상자만 놓는다: 지금까지의 수, 결과 한 줄 */
  bare?: boolean;
  /** 상자 하나를 아래에서 가리키는 이름표 */
  hand?: { at: string; label: string };
  /** 이웃한 상자를 선으로 잇는 줄. 사이를 넓힌다 */
  chain?: boolean;
  /** 좁은 화면에서 한 줄에 놓는 수. 넘치면 줄을 바꾼다 */
  fold?: number;
}

export interface RoomLink {
  from: string;
  to: string;
  /** 기본: 가리키는 상자의 색 */
  tone?: Tone;
  /** 지금 흐르나 (기본: 막히지 않았으면 흐른다) */
  active?: boolean;
  /** 막힌 길: 점선과 가위표 */
  blocked?: boolean;
  /** 점선. 막힌 것은 아니고, 이름으로만 가리키거나 아직 없는 길 */
  dashed?: boolean;
}

interface Slot extends Point {
  w: number;
  h: number;
  size: number;
  room: number;
  tone: Tone;
}

/** 이 판의 치수. 방이 셋이면 조금씩 줄인다 */
function measures(v: StageView, tight: boolean) {
  return {
    w: v.pick(872, 376),
    /** 방의 이름이 차지하는 높이와 그 맞은편 여백 */
    strip: tight ? v.pick(34, 29) : v.pick(42, 31),
    pad: tight ? v.pick(14, 11) : v.pick(22, 14),
    between: tight ? v.pick(32, 26) : v.pick(62, 44),
    /** 테 없는 줄은 위 방에 바싹 붙인다 */
    near: v.pick(30, 20),
    hand: v.pick(48, 36),
    /** 한 방 안에서 줄과 줄 사이 */
    line: v.pick(26, 24),
    edge: v.pick(40, 14),
    boxH: v.pick(102, 72),
    size: v.pick(25, 15),
  };
}

/** 폭 cell 을 저마다 차지하는 상자 n 개의 폭. 하나나 둘이면 다 채우지 않는다 */
const boxWidth = (v: StageView, n: number, cell: number, chain = false) =>
  Math.min(
    v.pick(n === 1 ? 500 : 340, 330),
    cell - (chain ? v.pick(n > 3 ? 58 : 80, 32) : v.pick(26, 8)),
  );

/** 나란한 상자의 글자는 같은 크기로 쓴다. 가장 긴 이름에 맞춘다 */
const sameSize = (v: StageView, boxes: readonly RoomBox[], w: number, size: number) =>
  Math.min(
    ...boxes.map((b) =>
      fitSize(b.label ?? "", w - 2 * Math.min(14, w * 0.08), size, minText(v), true),
    ),
  );

/** 선이 꽂히는 두 자리. 상자의 한 변에 여럿이 꽂히면 상대가 놓인 차례대로 벌린다 */
function plugged(
  links: readonly RoomLink[],
  slots: Map<string, Slot>,
  across: boolean,
  v: StageView,
) {
  const lines = links.map(({ from, to }) => {
    const a = slots.get(from);
    const b = slots.get(to);
    if (!a || !b) throw new Error(`없는 상자를 잇는 선: ${from} -> ${to}`);
    const flat = across ? a.room !== b.room : a.y === b.y;
    return { a, b, flat, out: Math.sign(flat ? b.x - a.x : b.y - a.y) };
  });
  const plug = (at: number, me: Slot, other: Slot, flat: boolean, out: number): Point => {
    const along = (s: Slot) => (flat ? s.y : s.x);
    const mates = lines.flatMap((l, i) => {
      if (l.flat !== flat) return [];
      if (l.a === me && l.out === out) return [{ i, s: along(l.b) }];
      return l.b === me && l.out === -out ? [{ i, s: along(l.a) }] : [];
    });
    const rank = mates.filter(
      (m) => m.s < along(other) || (m.s === along(other) && m.i < at),
    ).length;
    const off = (rank - (mates.length - 1) / 2) * v.pick(40, 18);
    return flat
      ? { x: me.x + (out * me.w) / 2, y: me.y + off }
      : { x: me.x + off, y: me.y + (out * me.h) / 2 };
  };
  return lines.map(({ a, b, flat, out }, i) => ({
    a: plug(i, a, b, flat, out),
    b: plug(i, b, a, flat, -out),
  }));
}

export function Rooms(
  {
    rooms,
    links: wanted = [],
    level,
    verdict,
    tone = "idle",
    across = false,
  }: {
    rooms: readonly Room[];
    /** 이 단계에 없는 선은 false 나 null 로 둔다: s.wired && { from, to } */
    links?: readonly (RoomLink | false | null)[];
    /** 맨 위 눈금: 찬 정도 */
    level?: Level;
    /** 맨 아래 알약: 이 단계의 결론 한 줄 */
    verdict?: string;
    /** 결론과 방의 테의 색 */
    tone?: Tone;
    /** 넓은 화면에서 방을 옆으로 세우고 상자는 아래로 쌓는다. 좁은 화면에서는 방이 위에서 아래로 놓인다 */
    across?: boolean;
  },
  v: StageView = WIDE_VIEW,
): ReactNode {
  const links = wanted.filter((link) => !!link);
  const side = across && !v.narrow;
  const seats = Math.max(...rooms.map((room) => room.boxes.length));
  const m = measures(v, !side && rooms.length > 2);
  const gauge = levelPart(v, level);
  const pill = verdictPart(v, verdict, tone);
  const head = gauge.h && gauge.h + v.pick(32, 22);
  const foot = pill.h && pill.h + v.pick(24, 16);
  const slots = new Map<string, Slot>();
  const frames: { x: number; y: number; w: number; h: number }[] = [];
  let from: number;
  let bottom: number;

  if (side) {
    const gap = 62;
    const w = (m.w - gap * (rooms.length - 1)) / rooms.length;
    const boxH = 116;
    const h = m.strip + 6 + seats * boxH + (seats - 1) * m.line + m.pad;
    const top = (v.h - head - h - foot) / 2 + head;
    from = top;
    const boxW = w - 36;
    const size = sameSize(
      v,
      rooms.flatMap((room) => room.boxes),
      boxW,
      m.size,
    );
    rooms.forEach((room, r) => {
      const x = v.cx - m.w / 2 + w / 2 + r * (w + gap);
      frames.push({ x, y: top + h / 2, w, h });
      room.boxes.forEach((b, i) =>
        slots.set(b.id, {
          x,
          y: top + m.strip + 6 + boxH / 2 + i * (boxH + m.line),
          w: boxW,
          h: boxH,
          size,
          room: r,
          tone: b.tone ?? "idle",
        }),
      );
    });
    bottom = top + h;
  } else {
    const per = (room: Room) => (across ? seats : (v.narrow && room.fold) || room.boxes.length);
    const linesOf = (room: Room) => Math.ceil(room.boxes.length / per(room));
    const shell = (room: Room) =>
      (room.bare ? 0 : m.strip + m.pad) + (linesOf(room) - 1) * m.line + (room.hand ? m.hand : 0);
    const share = (room: Room) => (room.bare ? 0.72 : 1);
    const above = (room: Room, r: number) => (r === 0 ? 0 : room.bare ? m.near : m.between);
    const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
    const count = sum(rooms.map((room) => linesOf(room) * share(room)));
    const fixed = head + sum(rooms.map((room, r) => shell(room) + above(room, r))) + foot;
    const full = Math.min(m.boxH, (v.h - 2 * m.edge - fixed) / count);
    let top = (v.h - fixed - count * full) / 2 + head;
    from = top;
    rooms.forEach((room, r) => {
      top += above(room, r);
      const boxH = full * share(room);
      const h = shell(room) + linesOf(room) * boxH;
      frames.push({ x: v.cx, y: top + h / 2, w: m.w, h });
      const cell = (m.w - v.pick(16, 6)) / per(room);
      const boxW = boxWidth(v, per(room), cell, room.chain);
      const size = sameSize(v, room.boxes, boxW, m.size);
      // 첫 방의 이름은 위에, 다음 방부터는 위에서 선이 들어오므로 아래에 적는다
      const first = top + (room.bare ? 0 : r === 0 ? m.strip : m.pad) + boxH / 2;
      room.boxes.forEach((b, i) =>
        slots.set(b.id, {
          x: v.cx + ((i % per(room)) - (per(room) - 1) / 2) * cell,
          y: first + Math.floor(i / per(room)) * (boxH + m.line),
          w: boxW,
          h: boxH,
          size,
          room: r,
          tone: b.tone ?? "idle",
        }),
      );
      top += h;
    });
    bottom = top;
  }

  const lines = plugged(links, slots, side, v);
  return (
    <>
      {rooms.map((room, r) =>
        room.bare ? null : (
          <Zone
            key={`room-${r}`}
            {...frames[r]}
            label={room.label}
            under={!side && r > 0}
            tone={room.tone ?? tone}
            on={room.on ?? true}
          />
        ),
      )}
      {links.map(({ from, to, tone: color, active, blocked = false, dashed = false }, i) => {
        const { a, b } = lines[i];
        const aim = color ?? slots.get(to)!.tone;
        // 짧은 선에서는 가위표가 화살촉을 가린다
        const short = Math.hypot(a.x - b.x, a.y - b.y) < v.pick(76, 40);
        return (
          <Wire
            key={`${from}>${to}`}
            from={a}
            to={b}
            tone={blocked ? "danger" : aim === "dark" || aim === "ghost" ? "idle" : aim}
            active={active ?? (!blocked && aim !== "dark" && aim !== "ghost")}
            broken={blocked || dashed}
            arrow={!blocked || !short}
          />
        );
      })}
      {rooms.flatMap((room) =>
        room.boxes.map(({ id, tone: color = "idle", dim, lift, label, sub }) => {
          const { x, y, w, h, size } = slots.get(id)!;
          const box = { x, y, w, h, size, label, sub, tone: color, lift };
          return <Block key={id} {...box} dim={dim ?? color === "ghost"} />;
        }),
      )}
      {links.map(({ from, to, blocked }, i) => {
        const { a, b } = lines[i];
        return blocked ? (
          <Cross
            key={`x-${from}>${to}`}
            x={(a.x + b.x) / 2}
            y={(a.y + b.y) / 2}
            r={v.pick(15, 11)}
          />
        ) : null;
      })}
      {rooms.flatMap((room) =>
        room.boxes.map(({ id, gone }) => {
          const { x, y, w, h } = slots.get(id)!;
          return gone ? (
            <Cross
              key={`gone-${id}`}
              x={x + w / 2 - v.pick(12, 5)}
              y={y - h / 2 + v.pick(12, 8)}
              r={v.pick(13, 9)}
            />
          ) : null;
        }),
      )}
      {rooms.map(({ hand }, r) => {
        if (!hand) return null;
        const { x, y, h } = slots.get(hand.at)!;
        return (
          <Pointer
            key={`hand-${r}`}
            x={x}
            y={y + h / 2 + v.pick(9, 7)}
            size={v.pick(18, 12.5)}
            mono={false}
            label={hand.label}
          />
        );
      })}
      {gauge.draw(from - head)}
      {pill.draw(bottom + v.pick(24, 16))}
    </>
  );
}
