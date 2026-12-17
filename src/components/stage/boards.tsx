"use client";

// 글자가 여러 줄인 물건: 카드(Card: 이름과 값 몇 줄, 패킷이나 제어 블록)와 표(Board: 머리글과 줄 몇 개).
// 한 장면에서 카드는 네 줄, 표는 다섯 줄을 넘기지 않는다. 더 필요하면 레슨을 나눈다.
import type { CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Block, type BlockProps } from "./actors";
import { useCalm, useStageMotion } from "./motion";
import { useCanvas } from "./stage";
import type { Tone } from "./tone";
import { MIN_TEXT, fitSize, textUnits } from "./view";

export interface CardRow {
  /** 칸 이름. 없으면 값만 */
  name?: string;
  value: string;
  /** 이번에 바뀌었거나 읽는 칸의 색 */
  tone?: Exclude<Tone, "ghost" | "dark">;
  /** 값이 한국어 글이면 false */
  mono?: boolean;
}

export const cardHeight = (rows: number, size: number, title = false) =>
  rows * size * 1.55 + size * 0.9 + (title ? size * 1.5 : 0);

/** 이름과 값이 몇 줄 적힌 상자. 값이 바뀌면 그 줄만 새로 떠오른다 */
export function Card({
  rows,
  title,
  size = 18,
  tone = "dark",
  ...block
}: Omit<BlockProps, "h" | "label" | "sub" | "children" | "mono" | "align"> & {
  rows: readonly CardRow[];
  title?: string;
}) {
  const t = useStageMotion();
  const calm = useCalm();
  const { view } = useCanvas();
  const min = view.narrow ? MIN_TEXT.narrow : MIN_TEXT.wide;
  const h = cardHeight(rows.length, size, Boolean(title));
  const pad = size * 0.75;
  const nameSize = Math.max(min, size * 0.84);
  const nameW = Math.max(
    0,
    ...rows.map((r) => (r.name ? textUnits(r.name) * nameSize + size * 0.7 : 0)),
  );
  const top = -h / 2 + size * 0.45 + (title ? size * 1.5 : 0);
  const left = -block.w / 2 + pad;
  return (
    <Block {...block} h={h} tone={tone}>
      {title ? (
        <text
          className="st-ink"
          x={0}
          y={-h / 2 + size * 1.15}
          fontSize={fitSize(title, block.w - pad * 2, size, min)}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {title}
        </text>
      ) : null}
      {rows.map((row, i) => {
        const y = top + (i + 0.5) * size * 1.55;
        const mono = row.mono !== false;
        return (
          <g key={row.name ?? i}>
            {row.tone ? (
              <motion.rect
                key={`${row.tone}${row.value}`}
                className="st-row-mark"
                style={{ "--tone": `var(--tone-${row.tone})` } as CSSProperties}
                x={-block.w / 2 + 5}
                y={y - size * 0.74}
                width={block.w - 10}
                height={size * 1.48}
                rx={5}
                initial={calm ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={t("fade", block.after)}
              />
            ) : null}
            {row.name ? (
              <text
                className={`st-ink${row.tone ? " st-ink--on-mark" : " st-ink--sub"}`}
                x={left}
                y={y}
                fontSize={nameSize}
                dominantBaseline="central"
              >
                {row.name}
              </text>
            ) : null}
            <motion.text
              key={row.value}
              className={`st-ink${row.tone ? " st-ink--on-mark" : ""}${mono ? " st-mono" : ""}`}
              fontSize={fitSize(row.value, block.w - pad * 1.6 - nameW, size, min, mono)}
              dominantBaseline="central"
              initial={calm ? false : { x: left + nameW, y: y + 7, opacity: 0 }}
              animate={{ x: left + nameW, y, opacity: 1 }}
              transition={t("move", block.after)}
            >
              {row.value}
            </motion.text>
          </g>
        );
      })}
    </Block>
  );
}

export interface BoardRow {
  key: string;
  cells: readonly string[];
  tone?: Tone;
  lift?: boolean;
  dim?: boolean;
}

/** 표. (x, y) 는 첫 줄 위 머리글까지 포함한 전체의 가운데 위가 아니라, 표 전체의 가운데다 */
export function Board({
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
}) {
  const t = useStageMotion();
  const { view } = useCanvas();
  const min = view.narrow ? MIN_TEXT.narrow : MIN_TEXT.wide;
  const n = Math.max(slots ?? 0, rows.length, 1);
  const w = cols.reduce((a, c) => a + c.w, 0);
  const rowH = size * 1.9;
  const gap = size * 0.5;
  const headH = size * 1.75;
  const titleH = title ? size * 1.7 : 0;
  const h = titleH + headH + n * rowH + (n - 1) * gap;
  const left = x - w / 2;
  const centers = cols.map(
    (c, i) => left + cols.slice(0, i).reduce((a, b) => a + b.w, 0) + c.w / 2,
  );
  const rowY = (i: number) => y - h / 2 + titleH + headH + rowH / 2 + i * (rowH + gap);
  const headSize = Math.max(min, size * 0.84);
  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: t("fade") }}
      transition={t("fade", after)}
    >
      {title ? (
        <text
          className="st-say"
          x={x}
          y={y - h / 2 + size * 0.6}
          fontSize={size}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {title}
        </text>
      ) : null}
      {cols.map((c, i) => (
        <text
          key={c.label}
          className="st-say st-say--dim"
          x={centers[i]}
          y={y - h / 2 + titleH + headH * 0.36}
          fontSize={headSize}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {c.label}
        </text>
      ))}
      {Array.from({ length: n }, (_, i) =>
        i >= rows.length ? (
          <rect
            key={`slot${i}`}
            className="st-ghost st-slot-row"
            x={left}
            y={rowY(i) - rowH / 2}
            width={w}
            height={rowH}
            rx={6}
          />
        ) : null,
      )}
      <AnimatePresence initial={false}>
        {rows.map((row, i) => (
          <Block
            key={row.key}
            x={x}
            y={rowY(i)}
            w={w}
            h={rowH}
            depth={8}
            tone={row.tone ?? "dark"}
            lift={row.lift}
            dim={row.dim}
            after={after}
          >
            {row.cells.map((cell, c) => (
              <text
                key={c}
                className={`st-ink${mono ? " st-mono" : ""}`}
                x={centers[c] - x}
                y={0}
                fontSize={fitSize(cell, cols[c].w - size * 0.5, size, min, mono)}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {cell}
              </text>
            ))}
          </Block>
        ))}
      </AnimatePresence>
    </motion.g>
  );
}
