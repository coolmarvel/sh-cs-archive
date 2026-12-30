"use client";

// 자리 배치: 이름 붙은 자리(밖, 줄, 방)를 늘어놓고, 상자가 단계마다 자리에서 자리로 옮겨 간다.
// 위에는 상태 알약, 아래에는 이 단계의 판정. 자리의 폭과 높이, 상자의 줄바꿈은 여기서 셈한다.
//   <Places
//     chips={[{ id: "owner", text: "m 의 주인 T1", tone: "violet" }]}
//     rows={[[
//       { label: "밖", things: [{ id: "T2", label: "T2" }] },
//       { label: "방", tone: "active", seats: 1, things: [{ id: "T1", label: "T1" }], fixed: { id: "count", label: "0" } },
//     ]]}
//     note={{ text: "방 안 스레드 1" }}
//   />
import type { ReactNode } from "react";
import { Block, Cross, Gauge, Pill, SEAT, Shelf, Zone, type BlockProps } from "./actors";
import { minText } from "./canvas";
import { Chips, chipSize, type Chip } from "./chips";
import type { Tone } from "./tone";
import { WIDE_VIEW, fitSize, type StageView } from "./view";

export interface Thing extends Pick<BlockProps, "label" | "sub" | "tone" | "lift"> {
  /** 단계가 바뀌어도 같은 이름. 자리가 바뀌면 이 이름으로 이어서 옮겨 간다 */
  id: string;
  /** 보통 상자의 몇 배 폭인가 */
  wide?: number;
  /** 잘못된 물건: 귀퉁이에 가위표를 찍는다 */
  wrong?: boolean;
  /** 얼마나 했나 (0 ~ 1). 상자 대신 눈금을 그린다 */
  done?: number;
}

export interface Place {
  label: string;
  /** 켜진 테의 색. 없으면 꺼 둔다 */
  tone?: Tone;
  /** 폭의 몫 (기본 1) */
  share?: number;
  things: readonly Thing[];
  /** 비어 있어도 점선으로 보이는 칸의 수 */
  seats?: number;
  /** 옮겨 다니지 않고 늘 오른쪽에 있는 물건: 함께 쓰는 값 */
  fixed?: Thing;
  /** 물건 밑에 선반을 깐다 */
  shelf?: boolean;
  /** 아무도 받지 못한 자리: 가운데에 가위표를 찍는다 */
  wrong?: boolean;
}

/** 폭이 저마다 다른 물건을 넘치지 않게 줄로 나눈다 */
function wrap(widths: readonly number[], gap: number, room: number): number[][] {
  const lines: number[][] = [];
  let used = Infinity;
  widths.forEach((w, i) => {
    if (used + gap + w > room) {
      lines.push([]);
      used = -gap;
    }
    lines[lines.length - 1].push(i);
    used += gap + w;
  });
  return lines;
}

export function Places(
  {
    chips,
    rows,
    note,
    roomy = false,
  }: {
    /** 맨 위 알약: 잠금의 주인처럼 늘 알아야 하는 값 */
    chips: readonly (Chip | false | null)[];
    /** 자리의 줄. 한 줄뿐이면 좁은 화면에서는 위에서 아래로 쌓는다 */
    rows: readonly (readonly Place[])[];
    /** 맨 아래 알약: 이 단계의 판정 */
    note?: { text: string; tone?: Tone };
    /** 상자의 작은 글자가 길다: 상자를 넓게 */
    roomy?: boolean;
  },
  v: StageView = WIDE_VIEW,
): ReactNode {
  const grid = v.narrow && rows.length === 1 ? rows[0].map((place) => [place]) : rows;
  const w = v.pick(872, 376);
  const between = v.pick(24, 10);
  const pill = chipSize(v) * 1.75;
  const gap = v.pick(26, 11);
  // 좁은 화면에서 자리가 둘씩 나란하면 상자도 조금 줄인다
  const tight = v.narrow && grid.some((row) => row.length > 1);
  const box = {
    w: roomy ? v.pick(108, 88) : v.pick(80, tight ? 50 : 56),
    h: v.pick(88, 60),
  };
  const near = v.pick(14, tight ? 8 : 12);
  const size = v.pick(24, 15);
  const strip = v.pick(40, 26);
  const foot = v.pick(14, 6);
  const rowH = grid.length === 1 ? 278 : v.pick(156, grid.length > 2 ? 111 : 132);
  const tall = grid.length * rowH + (grid.length - 1) * between;
  const top = (v.h - tall - (pill + gap) * (note ? 2 : 1)) / 2;
  const first = top + pill + gap;

  const cells = grid.flatMap((row, r) => {
    const unit =
      (w - between * (row.length - 1)) / row.reduce((sum, { share = 1 }) => sum + share, 0);
    let left = v.cx - w / 2;
    return row.map((place) => {
      const width = (place.share ?? 1) * unit;
      const zone = { x: left + width / 2, y: first + r * (rowH + between) + rowH / 2, w: width };
      left += width + between;
      // 물건, 빈칸, 늘 있는 물건의 차례로 놓는다
      const { things, seats = 0, fixed } = place;
      const line: (Thing | null)[] = [...things];
      while (line.length < seats) line.push(null);
      if (fixed) line.push(fixed);
      const widths = line.map((thing) => box.w * (thing?.wide ?? 1));
      const lines = wrap(widths, near, width - v.pick(20, 10));
      const middle = zone.y + (strip - foot) / 2;
      const spots = lines.flatMap((ids, k) => {
        const full = ids.reduce((sum, i) => sum + widths[i], 0) + near * (ids.length - 1);
        let x = zone.x - full / 2;
        return ids.map((i) => {
          const spot = {
            x: x + widths[i] / 2,
            y: middle + (k - (lines.length - 1) / 2) * (box.h + near),
            w: widths[i],
            h: box.h,
          };
          x += widths[i] + near;
          return { thing: line[i], seat: i < seats, full, spot };
        });
      });
      return { place, zone, spots, middle };
    });
  });
  const spots = cells.flatMap((cell) => cell.spots);

  return (
    <>
      <Chips key="chips" y={top + pill / 2} items={chips} />
      {cells.map(({ place: { label, tone }, zone }, i) => (
        <Zone key={`zone-${i}`} {...zone} h={rowH} label={label} tone={tone} on={!!tone} />
      ))}
      {cells.map(({ place, zone, spots: [spot] }, i) =>
        place.shelf ? (
          <Shelf
            key={`shelf-${i}`}
            x={zone.x}
            y={spot.spot.y + box.h / 2 + SEAT}
            w={spot.full + v.pick(28, 20)}
          />
        ) : null,
      )}
      {cells.flatMap((cell, c) =>
        cell.spots.map(({ seat, spot }, i) =>
          seat ? <Block key={`seat-${c}-${i}`} {...spot} tone="ghost" /> : null,
        ),
      )}
      {spots.map(({ thing, spot }) => {
        if (!thing) return null;
        const { id, label, sub, tone = "idle", lift, done } = thing;
        if (done !== undefined)
          return (
            <Gauge
              key={id}
              x={spot.x}
              y={spot.y + v.pick(12, 8)}
              w={spot.w}
              h={v.pick(24, 18)}
              value={done}
              tone={tone}
              label={label}
              size={v.pick(17, 12.5)}
            />
          );
        return <Block key={id} {...spot} {...{ label, sub, tone, lift, size }} />;
      })}
      {spots.map(({ thing, spot }) =>
        thing?.wrong ? (
          <Cross
            key={`x-${thing.id}`}
            x={spot.x + spot.w / 2 - v.pick(4, 2)}
            y={spot.y - spot.h / 2 + v.pick(4, 2)}
            r={v.pick(15, 10)}
          />
        ) : null,
      )}
      {cells.map(({ place, zone, middle }, i) =>
        place.wrong ? <Cross key={`x-zone-${i}`} x={zone.x} y={middle} r={v.pick(26, 17)} /> : null,
      )}
      {note ? (
        <Pill
          key="note"
          x={v.cx}
          y={first + tall + gap + pill / 2}
          size={fitSize(note.text, w - 40, chipSize(v), minText(v))}
          text={note.text}
          tone={note.tone ?? "idle"}
        />
      ) : null}
    </>
  );
}
