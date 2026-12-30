"use client";

// 카드 배치: 견주는 카드 둘셋. 넓은 화면에서는 나란히, 좁은 화면에서는 위아래로 놓고 맨 아래에 결론을 적는다.
//   <Cards
//     tone={s.verdictTone}
//     verdict={s.verdict}
//     cards={[{ id: "lru", title: "LRU", tone: "done", rows: [{ name: "3칸", value: "{ 5, 1, 2 }" }] }, ...]}
//   />
import type { ReactNode } from "react";
import { Block } from "./actors";
import { Card, cardHeight, type CardRow } from "./boards";
import { levelPart, verdictPart, type Level } from "./ends";
import type { Tone } from "./tone";
import { WIDE_VIEW, type StageView } from "./view";

export interface FactCard {
  /** 단계가 바뀌어도 같은 이름 */
  id: string;
  title: string;
  rows: readonly CardRow[];
  tone?: Tone;
  lift?: boolean;
  dim?: boolean;
  /** 카드 위에 얹는 상자. 좁은 화면에는 자리가 없어 제목만 남는다 */
  head?: { label: string; sub?: string; tone?: Tone; lift?: boolean };
}

/** 나란히(좁은 화면은 위아래로) 놓은 카드들. deep 에 글자 크기를 곱하고 gaps 를 더하면 높이다 */
export function cardsPart(v: StageView, cards: readonly FactCard[]) {
  const across = v.narrow ? 1 : cards.length;
  const gap = v.pick(28, 14);
  const w = (v.pick(872, 372) - gap * (across - 1)) / across;
  const units = cards.map(({ rows }) => cardHeight(rows.length, 1, true));
  const deep = v.narrow ? units.reduce((a, b) => a + b, 0) : Math.max(0, ...units);
  const x = (i: number) => (v.narrow ? v.cx : v.cx + (i - (across - 1) / 2) * (w + gap));
  return {
    deep,
    gaps: v.narrow ? gap * Math.max(0, cards.length - 1) : 0,
    x,
    w,
    draw: (top: number, size: number): ReactNode => {
      let next = top;
      return cards.map(({ id, title, rows, tone = "dark", lift, dim }, i) => {
        const h = units[i] * size;
        const y = next + h / 2;
        if (v.narrow) next += h + gap;
        return (
          <Card
            key={id}
            x={x(i)}
            y={y}
            w={w}
            size={size}
            title={title}
            rows={rows}
            tone={tone}
            lift={lift}
            dim={dim}
          />
        );
      });
    },
  };
}

export function Cards(
  {
    cards,
    level,
    verdict,
    tone,
  }: {
    cards: readonly FactCard[];
    /** 맨 위 눈금 */
    level?: Level;
    /** 맨 아래 알약: 이 단계의 결론 한 줄 */
    verdict?: string;
    tone?: Tone;
  },
  v: StageView = WIDE_VIEW,
): ReactNode {
  const table = cardsPart(v, cards);
  const gauge = levelPart(v, level);
  const pill = verdictPart(v, verdict, tone);
  const heads = v.narrow || !cards.some(({ head }) => head) ? 0 : 76;
  const above = (gauge.h && gauge.h + v.pick(32, 22)) + (heads && heads + 24);
  const below = pill.h && pill.h + v.pick(24, 16);
  const free = v.h - 2 * v.pick(44, 14) - above - below - table.gaps;
  const size = Math.min(v.pick(cards.length > 2 ? 20 : 23, 15), free / table.deep);
  const tall = table.deep * size + table.gaps;
  const start = (v.h - above - tall - below) / 2;
  const top = start + above;
  return (
    <>
      {gauge.draw(start)}
      {cards.map(({ id, head }, i) =>
        heads && head ? (
          <Block
            key={`head-${id}`}
            x={table.x(i)}
            y={top - 24 - heads / 2}
            w={table.w}
            h={heads}
            size={21}
            {...head}
          />
        ) : null,
      )}
      {table.draw(top, size)}
      {pill.draw(top + tall + v.pick(24, 16))}
    </>
  );
}
