"use client";

// 배치에 덧붙는 두 조각: 눈금(찬 정도, 남은 시간)과 맨 아래의 알약(이 단계의 결론).
// Rooms, Cards, Lineup 이 함께 쓴다. h 는 차지하는 높이이고 없으면 0 이다.
import type { ReactNode } from "react";
import { Gauge, Pill, Say } from "./actors";
import { minText } from "./canvas";
import type { Tone } from "./tone";
import { fitSize, type StageView } from "./view";

export interface Level {
  label: string;
  /** 0 ~ 1 */
  value: number;
  tone?: Tone;
  /** 막대 밑에 적는 자리들. at 은 0 ~ 1 */
  marks?: readonly { at: number; text: string; tone?: Exclude<Tone, "ghost" | "dark"> }[];
}

interface Part {
  h: number;
  /** top 은 이 조각의 위쪽 끝 */
  draw: (top: number) => ReactNode;
}

const NONE: Part = { h: 0, draw: () => null };

export function levelPart(v: StageView, level?: Level): Part {
  if (!level) return NONE;
  const { marks = [], ...gauge } = level;
  const size = v.pick(18, 13);
  const small = v.pick(15, 12);
  const bar = v.pick(24, 18);
  const w = v.pick(780, 340);
  const above = size * 1.35;
  return {
    h: above + bar + (marks.length ? small * 1.7 : 0),
    draw: (top) => (
      <>
        <Gauge
          key="level"
          x={v.cx}
          y={top + above + bar / 2}
          w={w}
          h={bar}
          size={size}
          {...gauge}
        />
        {marks.map(({ at, text, tone }) => (
          <Say
            key={`mark-${at}`}
            x={v.cx + (at - 0.5) * w}
            y={top + above + bar + small * 1.15}
            size={small}
            anchor={at === 0 ? "start" : at === 1 ? "end" : "middle"}
            text={text}
            tone={tone}
            dim={!tone}
            mono
          />
        ))}
      </>
    ),
  };
}

export function verdictPart(v: StageView, text = "", tone: Tone = "idle"): Part {
  if (!text) return NONE;
  const size = fitSize(text, v.pick(832, 336), v.pick(20, 13.5), minText(v));
  const h = size * 1.75;
  return {
    h,
    draw: (top) => (
      <Pill key="verdict" x={v.cx} y={top + h / 2} size={size} tone={tone} text={text} />
    ),
  };
}
