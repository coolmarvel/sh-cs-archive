"use client";

// 시간 줄: 칸 하나가 시간 한 단위다. 줄마다 칸을 늘어놓고, 맨 아래 줄 밑에 시각을 적는다.
//   <Timeline top={60} cell={[52, 25]} blank="-" marks={[0, 3, 5]} now={5}
//     lanes={[{ id: "cpu", name: "CPU", cells: [{ label: "A", tone: "active" }, null, ...] }]} />
import type { ReactNode } from "react";
import { Block, Say, Zone } from "./actors";
import type { Tone } from "./tone";
import { WIDE_VIEW, textUnits, type StageView } from "./view";

export interface Lane {
  id: string;
  /** 줄 왼쪽의 이름 */
  name?: string;
  tone?: Exclude<Tone, "ghost" | "dark">;
  /** 칸마다 무엇이 썼나. 비었으면 null */
  cells: readonly ({ label: string; tone: Tone } | null)[];
}

const sizes = (v: StageView, lanes: number) => {
  const cell = lanes > 2 ? v.pick(36, 22) : v.pick(44, lanes > 1 ? 26 : 28);
  const pad = lanes > 2 ? v.pick(4, 2) : v.pick(8, 4);
  const small = v.pick(15, 12);
  const step = cell + pad * 2 + v.pick(6, 3);
  return { cell, pad, small, step, marks: v.pick(20, 13) };
};

/** 시간 줄이 차지하는 높이 */
export function timelineHeight(v: StageView, lanes: number): number {
  const { cell, pad, small, step, marks } = sizes(v, lanes);
  return (lanes - 1) * step + cell + pad * 2 + marks + small * 0.55;
}

export function Timeline(
  {
    top,
    lanes,
    span = lanes[0].cells.length,
    cell,
    blank,
    marks,
    unit = 1,
    now,
  }: {
    top: number;
    lanes: readonly Lane[];
    /** 줄의 칸 수. 아직 지나지 않은 시간까지 자리를 잡아 둘 때 적는다 */
    span?: number;
    /** 한 칸의 폭: 넓은 화면, 좁은 화면. 칸이 많으면 무대에 맞게 줄인다 */
    cell: readonly [number, number];
    /** 빈 칸에 적을 글. 없으면 비워 둔다 */
    blank?: string;
    /** 시각을 적을 자리 (칸의 차례) */
    marks: readonly number[];
    /** 한 칸의 시간. 눈금은 자리 곱하기 이 값이다 */
    unit?: number;
    /** 지금 시각의 자리 */
    now?: number | null;
  },
  v: StageView = WIDE_VIEW,
): ReactNode {
  const at = sizes(v, lanes.length);
  const names = Math.max(0, ...lanes.map(({ name }) => (name ? textUnits(name) * at.small : 0)));
  const side = names && names + v.pick(20, 9);
  const w = Math.min(v.pick(...cell), (v.pick(872, 376) - side - at.pad * 2) / span);
  const x0 = v.cx + (side - span * w) / 2;
  const y = (i: number) => top + at.pad + at.cell / 2 + i * at.step;
  const bottom = y(lanes.length - 1) + at.cell / 2 + at.pad;
  return (
    <>
      {lanes.map(({ id }, i) => (
        <Zone
          key={`lane-${id}`}
          x={x0 + (span * w) / 2}
          y={y(i)}
          w={span * w + at.pad * 2}
          h={at.cell + at.pad * 2}
          tone="ghost"
        />
      ))}
      {lanes.map(({ id, name, tone }, i) =>
        name ? (
          <Say
            key={`name-${id}`}
            x={x0 - at.pad - v.pick(12, 5)}
            y={y(i)}
            text={name}
            size={at.small}
            anchor="end"
            tone={tone}
          />
        ) : null,
      )}
      {lanes.flatMap(({ id, cells }, i) =>
        cells.map((used, k) =>
          used || blank ? (
            <Block
              key={`${id}-${k}`}
              x={x0 + (k + 0.5) * w}
              y={y(i)}
              w={w - v.pick(8, 4)}
              h={at.cell}
              tone={used?.tone ?? "ghost"}
              label={used?.label ?? blank}
              size={v.pick(17, 12.5)}
            />
          ) : null,
        ),
      )}
      {marks.map((k) => (
        <Say
          key={`mark-${k}`}
          x={x0 + k * w}
          y={bottom + at.marks}
          text={String(k * unit)}
          size={at.small}
          tone={k === now ? "focus" : undefined}
        />
      ))}
    </>
  );
}
