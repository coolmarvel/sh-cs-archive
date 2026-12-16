"use client";

// 힙과 우선순위 큐 장면 (DSA-004). 위에 완전 이진 트리, 아래에 같은 원소를 담은 배열. 원소는 값으로 구별해
// 바꾸기 단계에서 트리와 배열 양쪽에서 자리를 옮겨 간다(Motion). 움직이는 원소 k 는 파란 바탕, 비교 상대는
// 테두리, siftDown 이 살펴본 다른 자식은 점선. 코드 패널은 레슨의 siftUp, siftDown, heapify 와 같은 줄이다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import { CODE, HEAP_TEXT, heapFrames, parent, type HeapScenario, type HeapState } from "./frames";
import {
  ARRAY_Y,
  CELL_H,
  CELL_W,
  CHIP,
  cellX,
  chipWidth,
  INDEX_Y,
  NODE_R,
  nodeAt,
  VARS_Y,
  VIEW_H,
  VIEW_W,
} from "./layout";

export const SCENARIO_LABELS: Record<Locale, Record<HeapScenario, string>> = {
  ko: { offer: "넣기(offer)", poll: "꺼내기(poll)", heapify: "한꺼번에 만들기(heapify)" },
  en: {
    offer: "Insert (offer)",
    poll: "Remove the minimum (poll)",
    heapify: "Build at once (heapify)",
  },
};

const SPRING = { type: "spring", stiffness: 240, damping: 26 } as const;

/** 변수 줄: siftUp 은 k 와 p, siftDown 은 k 와 c, heapify 는 i 도 */
export function varsText(s: HeapState): string {
  const parts: string[] = [];
  if (s.i !== null) parts.push(`i = ${s.i}`);
  if (s.k !== null) parts.push(`k = ${s.k}`);
  if (s.other !== null) parts.push(`${s.scenario === "offer" ? "p" : "c"} = ${s.other}`);
  parts.push(`n = ${s.n}`);
  return parts.join(", ");
}

export const takenText = (s: HeapState, locale: Locale) =>
  s.taken === null ? "" : `${HEAP_TEXT[locale].vars.taken}: ${s.taken}`;

function Scene({ state: s, label, locale }: { state: HeapState; label: string; locale: Locale }) {
  const role = (i: number) =>
    i === s.k
      ? " stage-heap--k"
      : i === s.other
        ? " stage-heap--other"
        : s.cands.includes(i)
          ? " stage-heap--cand"
          : "";
  const activeEdge = (child: number) =>
    s.k !== null &&
    s.other !== null &&
    child === Math.max(s.k, s.other) &&
    parent(child) === Math.min(s.k, s.other);
  const taken = takenText(s, locale);
  return (
    <svg
      className="stage-svg stage-svg--tall"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={label}
    >
      {/* 트리 간선: 칸 자리끼리 (원소가 움직여도 간선은 그대로) */}
      {Array.from({ length: s.n }, (_, i) => i)
        .filter((i) => i > 0)
        .map((i) => {
          const a = nodeAt(parent(i));
          const b = nodeAt(i);
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const ux = (b.x - a.x) / len;
          const uy = (b.y - a.y) / len;
          return (
            <line
              key={`e${i}`}
              className={`stage-heap-edge${activeEdge(i) ? " stage-heap-edge--active" : ""}`}
              x1={a.x + ux * NODE_R}
              y1={a.y + uy * NODE_R}
              x2={b.x - ux * NODE_R}
              y2={b.y - uy * NODE_R}
            />
          );
        })}
      {/* 칸 번호: 트리 마디 왼쪽 */}
      {Array.from({ length: s.n }, (_, i) => (
        <text
          key={`ti${i}`}
          className="stage-heap-tindex"
          x={nodeAt(i).x - NODE_R - 4}
          y={nodeAt(i).y + 4}
        >
          {i}
        </text>
      ))}
      {/* 트리 마디: 값으로 구별해 자리를 옮긴다 */}
      {s.a.slice(0, s.n).map((v, i) => {
        const p = nodeAt(i);
        return (
          <motion.g key={`n${v}`} initial={false} animate={{ x: p.x, y: p.y }} transition={SPRING}>
            <circle className={`stage-heap-node${role(i)}`} r={NODE_R} />
            <text className="stage-heap-value" y={5}>
              {v}
            </text>
          </motion.g>
        );
      })}
      {/* poll 이 꺼낸 값 */}
      {taken && (
        <g>
          <rect
            className="stage-heap-chip"
            x={CHIP.x}
            y={CHIP.y}
            width={chipWidth(taken)}
            height={CHIP.h}
          />
          <text className="stage-heap-chip-label" x={CHIP.x + chipWidth(taken) / 2} y={CHIP.y + 14}>
            {taken}
          </text>
        </g>
      )}
      {/* 배열 칸: 앞 n 칸이 힙, 그 뒤는 빈칸 */}
      {Array.from({ length: s.cap }, (_, i) => (
        <g key={`c${i}`}>
          <rect
            className={`stage-heap-cell${i >= s.n ? " stage-heap-cell--empty" : role(i)}`}
            x={cellX(s.cap, i)}
            y={ARRAY_Y}
            width={CELL_W}
            height={CELL_H}
          />
          <text className="stage-heap-index" x={cellX(s.cap, i) + CELL_W / 2} y={INDEX_Y}>
            {i}
          </text>
        </g>
      ))}
      {s.a.slice(0, s.n).map((v, i) => (
        <motion.text
          key={`v${v}`}
          className="stage-heap-value"
          initial={false}
          animate={{ x: cellX(s.cap, i) + CELL_W / 2 }}
          transition={SPRING}
          y={ARRAY_Y + 23}
        >
          {v}
        </motion.text>
      ))}
      <text className="stage-heap-vars" x={VIEW_W / 2} y={VARS_Y}>
        {varsText(s)}
      </text>
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e): "swap | [1,3,0,7,4,5,2] n=7 | k=2 other=- | -" */
export function stageLabel(s: HeapState): string {
  const o = (v: number | null) => (v === null ? "-" : String(v));
  return `${s.event} | [${s.a.slice(0, s.n).join(",")}] n=${s.n} | k=${o(s.k)} other=${o(s.other)} | ${o(s.taken)}`;
}

export function HeapDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: HeapScenario[] = ["offer", "poll", "heapify"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => heapFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "최소 힙: 넣기, 꺼내기, 한꺼번에 만들기"
      : "Min-heap: insert, remove the minimum, build at once");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={CODE[scenario]}
      renderStage={(frame) => (
        <Scene state={frame.state} label={stageLabel(frame.state)} locale={locale} />
      )}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {scenarios.map((sc, i) => (
              <button
                key={sc}
                type="button"
                role="radio"
                aria-checked={i === preset}
                onClick={() => setPreset(i)}
              >
                {keepText(SCENARIO_LABELS[locale][sc])}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
