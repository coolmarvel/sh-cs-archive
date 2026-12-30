"use client";

// 글자가 여러 줄인 물건: 카드(Card: 이름과 값 몇 줄, 패킷이나 제어 블록)와 표(Board: 머리글과 줄 몇 개).
// 한 장면에서 카드는 네 줄, 표는 다섯 줄을 넘기지 않는다. 더 필요하면 레슨을 나눈다.
import type { ReactNode } from "react";
import { Block, Letters, Say, blockBody, names, type BlockProps } from "./actors";
import { clearOf, minText, useCanvas } from "./canvas";
import type { Tone } from "./tone";
import { WIDE_VIEW, fitSize, textUnits, type StageView } from "./view";

export interface CardRow {
  /** 칸 이름. 없으면 값만 */
  name?: string;
  value: string;
  /** 이번에 바뀌었거나 읽는 칸의 색 */
  tone?: Exclude<Tone, "ghost" | "dark">;
  /** 값이 한국어 글이면 false */
  mono?: boolean;
}

/** 카드의 한 줄 높이 (글자 크기의 몫). 이름을 값 위에 얹으면 두 줄 몫이다 */
const PITCH = { line: 1.55, stack: 2.5 } as const;

export const cardHeight = (rows: number, size: number, title = false, stack = false) =>
  rows * size * PITCH[stack ? "stack" : "line"] + size * 0.9 + (title ? size * 1.5 : 0);

export type CardProps = Omit<BlockProps, "h" | "label" | "sub" | "children" | "mono" | "align"> & {
  rows: readonly CardRow[];
  title?: string;
  /** 이름을 값의 왼쪽이 아니라 위에 적는다. 좁은 화면에서 긴 값의 글자가 커진다 */
  stack?: boolean;
};

/** 카드의 한 줄 */
function Row({
  row,
  w,
  y,
  size,
  nameSize,
  nameW,
  pitch,
  min,
}: {
  row: CardRow;
  w: number;
  y: number;
  size: number;
  nameSize: number;
  /** 이름이 차지하는 폭. 이름을 위에 적으면 0 이다 */
  nameW: number;
  /** 줄 높이 */
  pitch: number;
  min: number;
}) {
  const mono = row.mono !== false;
  const pad = size * 0.75;
  const left = -w / 2 + pad;
  /** 이름을 위에 적을 때 두 글줄이 줄의 가운데에서 벌어지는 양 */
  const apart = row.name && !nameW ? size * 0.55 : 0;
  return (
    <g className={row.tone && `t-${row.tone}`}>
      {row.tone ? (
        <rect
          key={row.tone}
          className="st-row-mark"
          x={-w / 2 + 5}
          y={Math.round((y - pitch / 2 + size * 0.035) * 10) / 10}
          width={w - 10}
          height={Math.round((pitch - size * 0.07) * 10) / 10}
          rx={5}
        />
      ) : null}
      {row.name ? (
        <Letters
          x={left}
          y={y - apart}
          size={nameSize}
          text={row.name}
          anchor="start"
          className={names("st-ink", !row.tone && "st-ink--sub")}
        />
      ) : null}
      <Letters
        x={left + nameW}
        y={y + apart}
        size={fitSize(row.value, w - pad * 1.6 - nameW, size, min, mono)}
        text={row.value}
        mono={mono}
        anchor="start"
      />
    </g>
  );
}

/** 이름과 값이 몇 줄 적힌 상자 */
export function Card({
  rows,
  title,
  size = 18,
  tone = "dark",
  stack = false,
  ...block
}: CardProps) {
  const min = minText(useCanvas().view);
  const h = cardHeight(rows.length, size, Boolean(title), stack);
  const pitch = size * PITCH[stack ? "stack" : "line"];
  const nameSize = Math.max(min, size * 0.84);
  const nameW = stack
    ? 0
    : Math.max(0, ...rows.map((r) => (r.name ? textUnits(r.name) * nameSize + size * 0.8 : 0)));
  const top = -h / 2 + size * 0.45 + (title ? size * 1.5 : 0);
  return (
    <Block {...block} h={h} tone={tone}>
      {title ? (
        <Letters
          y={-h / 2 + size * 1.15}
          size={fitSize(title, block.w - size * 1.5, size, min)}
          text={title}
        />
      ) : null}
      {rows.map((row, i) => (
        <Row
          key={row.name ?? i}
          row={row}
          w={block.w}
          y={top + (i + 0.5) * pitch}
          size={size}
          nameSize={nameSize}
          nameW={nameW}
          pitch={pitch}
          min={min}
        />
      ))}
    </Block>
  );
}

export const cardBody = (p: CardProps) =>
  blockBody({ ...p, h: cardHeight(p.rows.length, p.size ?? 18, Boolean(p.title), p.stack) });

export interface BoardRow {
  key: string;
  cells: readonly string[];
  tone?: Tone;
  lift?: boolean;
  dim?: boolean;
}

/**
 * 표. (x, y) 는 표 전체의 가운데다. 줄 하나가 상자 하나이고 머리글은 글자라서, 무대가 이 함수를 불러 물건으로 편다
 * (훅을 쓰지 않는다, stage.tsx 의 flatten).
 */
/** 표의 높이. 표를 다른 것과 함께 세로로 놓을 때 쓴다 */
export const boardHeight = (size: number, slots: number, titled = false) =>
  (titled ? size * 1.7 : 0) + size * 1.75 + slots * (size * 1.9) + (slots - 1) * (size * 0.5);

export function Board(
  {
    x,
    y,
    cols,
    rows,
    slots,
    size = 18,
    title,
    mono = true,
    after = 0,
  }: {
    x: number;
    y: number;
    /** 칸 이름과 폭 */
    cols: readonly { label: string; w: number }[];
    rows: readonly BoardRow[];
    /** 늘 비워 둘 줄 수. 빈 줄은 점선 자리로 보인다 (기본: 줄 수만큼) */
    slots?: number;
    size?: number;
    title?: string;
    /** 칸 값이 고정폭인가 */
    mono?: boolean;
    after?: number;
  },
  view: StageView = WIDE_VIEW,
): ReactNode {
  const min = minText(view);
  const n = Math.max(slots ?? 0, rows.length, 1);
  const w = cols.reduce((a, c) => a + c.w, 0);
  const rowH = size * 1.9;
  const gap = size * 0.5;
  const headH = size * 1.75;
  const titleH = title ? size * 1.7 : 0;
  const top = y - boardHeight(size, n, !!title) / 2;
  const centers = cols.map(
    (c, i) => x - w / 2 + cols.slice(0, i).reduce((a, b) => a + b.w, 0) + c.w / 2,
  );
  const rowY = (i: number) => top + titleH + headH + rowH / 2 + i * (rowH + gap);
  return (
    <>
      {title ? (
        <Say key="title" x={x} y={top + size * 0.6} text={title} size={size} after={after} />
      ) : null}
      {cols.map((c, i) => (
        <Say
          key={`head-${c.label || i}`}
          x={centers[i]}
          y={top + titleH + headH * 0.26}
          text={c.label}
          size={Math.max(min, size * 0.84)}
          after={after}
          dim
        />
      ))}
      {Array.from({ length: n - rows.length }, (_, i) => (
        <Block
          key={`slot-${rows.length + i}`}
          x={x}
          y={rowY(rows.length + i)}
          w={w}
          h={rowH}
          tone="ghost"
        />
      ))}
      {rows.map((row, i) => (
        <Block
          key={`row-${row.key}`}
          x={x}
          y={rowY(i)}
          w={w}
          h={rowH}
          tone={row.tone ?? "dark"}
          lift={row.lift}
          dim={row.dim}
          after={after}
        >
          {row.cells.map((cell, c) => (
            <Letters
              key={c}
              x={centers[c] - x}
              size={fitSize(cell, cols[c].w - 2 * clearOf(w, rowH, view), size, min, mono)}
              text={cell}
              mono={mono}
            />
          ))}
        </Block>
      ))}
    </>
  );
}
