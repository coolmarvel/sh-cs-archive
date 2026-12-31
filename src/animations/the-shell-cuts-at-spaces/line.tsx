"use client";

// 친 줄과 낱말. "셸이 한 줄을 읽는 법" 묶음의 장면이 함께 쓴다 (OS-026).
// 주황은 셸이 뜻을 두고 읽는 글자(따옴표, 역슬래시, $, 별표), 점선은 끊은 빈칸, 파랑은 글자로 남는 것이다.
import {
  Cells,
  Cross,
  Say,
  cellSpots,
  type Cell,
  type StageView,
  type Tone,
} from "@/components/stage";
import { WIDE_VIEW } from "@/components/stage/view";
import { read } from "./shell";

/** 친 줄, 낱말, 폴더처럼 세 줄로 놓을 때의 높이 */
export const rowsOf = (v: StageView) => v.pick([122, 272, 432], [92, 222, 362]);

const sum = (all: readonly number[]) => all.reduce((a, b) => a + b, 0);

/** 줄이나 상자들의 왼쪽 위에 적는 이름 */
export function Title(
  { x, y, h, text, mono }: { x: number; y: number; h: number; text: string; mono?: boolean },
  v: StageView = WIDE_VIEW,
) {
  const size = v.pick(19, 13);
  return (
    <Say x={x} y={y - h / 2 - v.pick(20, 14)} text={text} size={size} anchor="start" mono={mono} />
  );
}

/** 친 줄의 칸. 긴 줄은 화면에 맞춰 함께 줄인다 */
export function typedBox(line: string, v: StageView, max = v.pick(872, 376)) {
  const near = v.pick(4, 3);
  const w = Math.min(v.pick(36, 17), (max - near * (line.length - 1)) / line.length);
  return { w, near, h: v.pick(58, 40), size: Math.min(v.pick(25, 14), w * 0.86) };
}

/** 친 줄이 차지하는 폭 */
export function typedWidth(line: string, v: StageView, max?: number) {
  const { w, near } = typedBox(line, v, max);
  return line.length * (w + near) - near;
}

/** 친 줄. 글자마다 한 칸이고, 셸이 upto 까지 읽었다 */
export function Typed(
  {
    id = "typed",
    line,
    x,
    start,
    y,
    upto = line.length,
    title,
    max,
    tones = {},
  }: {
    id?: string;
    line: string;
    x?: number;
    /** x 가 줄의 왼쪽 끝이다 */
    start?: boolean;
    y: number;
    upto?: number;
    title?: string;
    max?: number;
    /** 몇 번째 글자만 다른 색으로 */
    tones?: Readonly<Record<number, Tone>>;
  },
  v: StageView = WIDE_VIEW,
) {
  const { letters, at } = read(line);
  const cells = letters.map(({ char, mark, live }, i): Cell => {
    const tone = i >= upto ? "idle" : at[i] === null ? "ghost" : mark || live ? "focus" : "active";
    return { label: char === " " ? "" : char, tone: tones[i] ?? tone };
  });
  const row = { x: x ?? v.cx, start, ...typedBox(line, v, max) };
  const [first] = cellSpots({ ...row, cells });
  return (
    <>
      {title ? (
        <Title key={`${id}-title`} x={first.x - first.w / 2} y={y} h={row.h} text={title} />
      ) : null}
      <Cells id={id} y={y} {...row} cells={cells} />
    </>
  );
}

export interface Part {
  text: string;
  tone?: Tone;
  lift?: boolean;
  dim?: boolean;
  /** 지워졌다: 흐려지고 귀퉁이에 가위표가 붙는다 */
  gone?: boolean;
  /** 상자 밑에 적는 말 */
  foot?: string;
  id?: string;
}

/** 낱말 상자의 크기. 다 들어갈 때까지 글자를 줄인다 */
export function wordBox(
  words: readonly Part[],
  v: StageView,
  max = v.pick(872, 376),
  small = false,
) {
  const near = small ? v.pick(11, 6) : v.pick(14, 7);
  const pad = small ? v.pick(28, 14) : v.pick(36, 16);
  let size = small ? v.pick(21, 12.5) : v.pick(25, 14);
  const wide = () => words.map(({ text }) => Math.max(text.length, 2) * size * 0.6 + pad);
  while (size > v.pick(16, 12) && sum(wide()) + near * (words.length - 1) > max) size -= 0.5;
  return { near, h: small ? v.pick(46, 30) : v.pick(64, 44), size, widths: wide() };
}

/** 낱말 상자들이 차지하는 폭 */
export function wordsWidth(words: readonly Part[], v: StageView, max?: number, small?: boolean) {
  const { widths, near } = wordBox(words, v, max, small);
  return sum(widths) + near * (widths.length - 1);
}

/** 낱말들. 빈칸이 든 낱말도 상자 하나다 */
export function Words(
  {
    id = "word",
    words,
    x,
    start,
    y,
    title,
    max,
    width,
    small,
    code,
  }: {
    id?: string;
    words: readonly Part[];
    x?: number;
    start?: boolean;
    y: number;
    title?: string;
    max?: number;
    /** 모든 상자의 폭 (기본: 글자에 맞춘다) */
    width?: number;
    /** 여러 줄을 쌓을 때의 작은 상자 */
    small?: boolean;
    /** 이름이 명령이다 (고정폭) */
    code?: boolean;
  },
  v: StageView = WIDE_VIEW,
) {
  const { widths, ...box } = wordBox(words, v, max, small);
  const cells = words.map(({ text, tone = "active", lift, dim, gone, id: name }, i): Cell => ({
    id: name ?? i,
    label: text,
    w: width ?? widths[i],
    tone,
    lift,
    dim: dim || gone,
  }));
  const row = { x: x ?? v.cx, start, w: 0, ...box };
  const spots = cellSpots({ ...row, cells });
  const [first] = spots;
  const corner = v.pick(6, 4);
  return (
    <>
      {title ? (
        <Title
          key={`${id}-title`}
          x={first.x - first.w / 2}
          y={y}
          h={row.h}
          text={title}
          mono={code}
        />
      ) : null}
      <Cells id={id} y={y} {...row} cells={cells} />
      {spots.map(({ x: at, w }, i) => {
        const { gone, foot } = words[i];
        return [
          foot ? (
            <Say
              key={`${id}-foot-${i}`}
              x={at}
              y={y + row.h / 2 + v.pick(19, 13)}
              text={foot}
              size={v.pick(18, 12.5)}
            />
          ) : null,
          gone ? (
            <Cross
              key={`${id}-gone-${i}`}
              x={at + w / 2 - corner}
              y={y - row.h / 2 + corner}
              r={v.pick(13, 9)}
            />
          ) : null,
        ];
      })}
    </>
  );
}
