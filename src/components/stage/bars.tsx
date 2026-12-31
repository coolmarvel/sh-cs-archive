"use client";

// 막대 줄: 이름, 막대, 값을 한 줄에 놓고 길이로 견준다. 조각이 여럿이면 이어 붙인다.
//   <Bars id="time" top={300} h={40} size={20} full={45} rows={[
//     { id: "fast", name: "빠른 컴퓨터", parts: [{ size: 7, tone: "active" }], note: "7 ns" }]} />
import type { ReactNode } from "react";
import { Block, Say, Wire, Zone, type BlockProps, type SayProps } from "./actors";
import { WIDE_VIEW, textUnits, type StageView } from "./view";

export interface BarPart extends Pick<BlockProps, "tone" | "lift" | "dim"> {
  /** 줄 안에서, 단계가 바뀌어도 같은 이름 (기본: 몇 번째 조각인가) */
  id?: string;
  /** 줄을 옮겨 다니는 조각의 이름. 그림 전체에서 하나여야 한다. id 대신 적는다 */
  roams?: string;
  size: number;
  /** 막대 안에 적을 글. 자리가 모자라면 적지 않는다 */
  label?: string;
}

export interface Bar {
  id: string;
  name: string;
  tone?: SayProps["tone"];
  dim?: boolean;
  parts: readonly BarPart[];
  /** 막대의 오른쪽에 적는 값 */
  note?: string;
}

interface BarShape {
  rows: readonly Pick<Bar, "name" | "note">[];
  /** 글자 크기 */
  size: number;
  /** 줄을 가득 채우는 크기 */
  full: number;
  /** 다른 단계에 나올 이름과 값. 가장 긴 것에 맞춰 두어 단계가 바뀌어도 막대가 밀리지 않는다 */
  widest?: { name?: string; note?: string };
}

/** 막대가 시작하는 자리, 끝나는 자리, 크기 1 의 폭 */
export function barSpan({ rows, size, full, widest = {} }: BarShape, v: StageView) {
  const room = (texts: readonly (string | undefined)[], gap: number) => {
    const w = Math.max(...texts.map((text) => textUnits(text ?? "") * size));
    return w ? w + gap : 0;
  };
  const half = v.pick(872, 376) / 2;
  const left = v.cx - half + room([...rows.map((r) => r.name), widest.name], v.pick(16, 8));
  const right = v.cx + half - room([...rows.map((r) => r.note), widest.note], v.pick(14, 7));
  return { left, right, px: (right - left) / full };
}

/** 조각마다의 폭. 아주 짧은 것도 보일 만큼은 그리고, 그만큼은 가장 긴 조각에서 뺀다 */
function widthsOf(parts: readonly BarPart[], px: number, apart: number, least: number): number[] {
  const widths = parts.map((part) => (part.size > 0 ? Math.max(part.size * px - apart, least) : 0));
  const drawn = widths.filter((w) => w > 0);
  const total = parts.reduce((sum, part) => sum + part.size, 0) * px;
  const extra = drawn.reduce((sum, w) => sum + w + apart, 0) - total;
  if (drawn.length > 1 && extra > 0) {
    const longest = widths.indexOf(Math.max(...widths));
    widths[longest] = Math.max(widths[longest] - extra, least);
  }
  return widths;
}

export function Bars(
  {
    id,
    top,
    h,
    gap = h / 2,
    rows,
    mark,
    ...shape
  }: Omit<BarShape, "rows"> & {
    /** 그림의 이름. 줄의 key 앞에 붙는다 */
    id: string;
    top: number;
    /** 막대의 높이와 줄 사이의 틈 */
    h: number;
    gap?: number;
    rows: readonly Bar[];
    /** 모든 줄을 세로로 지나는 선: 넘지 않아야 할 크기. 그 자리에서 조각을 나누면 선이 틈으로 보인다 */
    mark?: { at: number; label: string; tone?: SayProps["tone"] };
  },
  v: StageView = WIDE_VIEW,
): ReactNode {
  const { left, right, px } = barSpan({ rows, ...shape }, v);
  const { size } = shape;
  const pad = v.pick(4, 2.5);
  const apart = v.pick(3, 2.2);
  const y = (i: number) => top + h / 2 + i * (h + gap);
  const line = mark ? left + mark.at * px - apart / 2 : 0;
  return [
    rows.map((row, i) => (
      <Zone
        key={`${id}-lane-${row.id}`}
        x={(left + right) / 2}
        y={y(i)}
        w={right - left + pad * 2}
        h={h + pad * 2}
        tone="ghost"
      />
    )),
    mark
      ? [
          <Say
            key={`${id}-mark-name`}
            x={line}
            y={top - v.pick(40, 30)}
            text={mark.label}
            size={size}
            tone={mark.tone}
          />,
          <Wire
            key={`${id}-mark`}
            from={{ x: line, y: top - v.pick(22, 17) }}
            to={{ x: line, y: y(rows.length - 1) + h / 2 + v.pick(16, 11) }}
            tone={mark.tone}
            active
            free
          />,
        ]
      : null,
    rows.map(({ id: name, name: text, tone, dim }, i) =>
      text ? (
        <Say
          key={`${id}-name-${name}`}
          x={left - v.pick(16, 8)}
          y={y(i)}
          text={text}
          size={size}
          anchor="end"
          tone={tone}
          dim={dim}
        />
      ) : null,
    ),
    rows.flatMap(({ id: name, parts }, i) => {
      const widths = widthsOf(parts, px, apart, v.pick(4, 2.2));
      let from = left;
      return parts.map(({ id: part = "all", roams, size: amount, label, ...look }, k) => {
        const w = widths[k];
        const x = from + w / 2;
        from += w ? w + apart : 0;
        const letters = Math.min(size, h * 0.62);
        const fits = label && textUnits(label) * letters + v.pick(12, 7) <= w;
        return amount > 0 ? (
          <Block
            key={roams ? `${id}-${roams}` : `${id}-${name}-${part}`}
            x={x}
            y={y(i)}
            w={w}
            h={h}
            size={letters}
            mono={false}
            label={fits ? label : undefined}
            {...look}
          />
        ) : null;
      });
    }),
    rows.map(({ id: name, note, tone, dim }, i) =>
      note ? (
        <Say
          key={`${id}-note-${name}`}
          x={right + v.pick(14, 7)}
          y={y(i)}
          text={note}
          size={size}
          anchor="start"
          tone={tone}
          dim={dim}
        />
      ) : null,
    ),
  ];
}

/** 막대 줄들이 차지하는 높이 */
export const barsHeight = (rows: number, h: number, gap = h / 2) => rows * h + (rows - 1) * gap;
