"use client";

// 알약 줄: 짧은 상태 여러 개를 가운데에 고르게 늘어놓는다. 폭은 글자 폭 표로 셈하므로 사이가 늘 같다.
//   <Chips y={60} items={[{ id: "owner", text: "m 의 주인 T1", tone: "violet" }, waiting && { ... }]} />
import type { ReactNode } from "react";
import { Pill, pillSize } from "./actors";
import { minText } from "./canvas";
import type { Tone } from "./tone";
import { WIDE_VIEW, textUnits, type StageView } from "./view";

export interface Chip {
  /** 단계가 바뀌어도 같은 이름 */
  id: string;
  text: string;
  tone?: Tone;
  mono?: boolean;
}

/** 알약 글자의 크기. 줄이 넘치면 Chips 가 함께 줄인다 */
export const chipSize = (v: StageView) => v.pick(19, 13);

export function Chips(
  {
    items,
    y,
    size,
  }: {
    /** 이 단계에 없는 알약은 false 나 null 로 둔다 */
    items: readonly (Chip | false | null)[];
    y: number;
    size?: number;
  },
  v: StageView = WIDE_VIEW,
): ReactNode {
  const chips = items.filter((chip) => !!chip);
  const gap = v.pick(18, 10);
  const free = v.pick(872, 376) - gap * (chips.length - 1);
  const units = chips.reduce((sum, { text, mono }) => sum + textUnits(text, mono) + 1.5, 0);
  const letter = Math.max(minText(v), Math.min(size ?? chipSize(v), free / units));
  const widths = chips.map(({ text, mono = false }) => pillSize(text, letter, mono).w);
  let left = v.cx - (widths.reduce((a, b) => a + b, 0) + gap * (chips.length - 1)) / 2;
  return chips.map(({ id, text, tone = "idle", mono }, i) => {
    const x = left + widths[i] / 2;
    left += widths[i] + gap;
    return <Pill key={id} x={x} y={y} size={letter} text={text} tone={tone} mono={mono} />;
  });
}
