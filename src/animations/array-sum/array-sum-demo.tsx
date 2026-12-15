"use client";

// 배열 합 예제의 장면. 칸은 SVG viewBox 좌표로 배치하고, 포인터 i 의 이동만 Motion 으로 움직인다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { ARRAY_SUM_CODE, ARRAY_SUM_PRESETS, arraySumFrames, type ArraySumState } from "./frames";

// 무대 기하(viewBox 단위). 화면 크기에 맞춰 SVG 가 비율대로 줄어든다.
const CELL = 48;
const GAP = 8;
const PAD = 24;
const ROW_Y = 56;

function cellX(index: number): number {
  return PAD + index * (CELL + GAP);
}

function ArraySumStage({ state }: { state: ArraySumState }) {
  const width = Math.max(cellX(state.values.length) + PAD, 320);
  const pointerX = state.index === null ? null : cellX(state.index) + CELL / 2;

  return (
    <svg
      className="stage-svg"
      viewBox={`0 0 ${width} 200`}
      role="img"
      aria-label={`배열 [${state.values.join(", ")}], 현재 합계 ${state.sum}`}
    >
      <text className="stage-label" x={PAD} y={36}>
        a
      </text>
      {state.values.map((value, i) => {
        const tone =
          i === state.index
            ? "stage-cell--current"
            : state.done || (state.index !== null && i < state.index)
              ? "stage-cell--visited"
              : "";
        return (
          <g key={i}>
            <rect
              className={`stage-cell ${tone}`}
              x={cellX(i)}
              y={ROW_Y}
              width={CELL}
              height={CELL}
            />
            <text className="stage-value" x={cellX(i) + CELL / 2} y={ROW_Y + CELL / 2 + 6}>
              {value}
            </text>
            <text className="stage-index" x={cellX(i) + CELL / 2} y={ROW_Y + CELL + 18}>
              {i}
            </text>
          </g>
        );
      })}
      {pointerX !== null ? (
        <motion.g
          initial={false}
          animate={{ x: pointerX }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
        >
          <path className="stage-pointer" d="M0 132 l-7 12 h14 z" />
          <text className="stage-pointer-label" x={0} y={164}>
            i
          </text>
        </motion.g>
      ) : null}
      <text className="stage-label" x={PAD} y={192}>
        sum = <tspan className="stage-sum">{state.sum}</tspan>
      </text>
    </svg>
  );
}

export function ArraySumDemo() {
  const [preset, setPreset] = useState(0);
  const frames = useMemo(() => arraySumFrames(ARRAY_SUM_PRESETS[preset].values), [preset]);

  return (
    <StepPlayer
      // 입력을 바꾸면 재생기를 새로 만들어 처음 단계부터 시작한다
      key={preset}
      title="배열의 합 구하기"
      frames={frames}
      code={ARRAY_SUM_CODE}
      renderStage={(frame) => <ArraySumStage state={frame.state} />}
      options={
        <>
          <span className="anim__option-label">입력</span>
          <div className="sh-segment" role="radiogroup" aria-label="입력 선택">
            {ARRAY_SUM_PRESETS.map((p, i) => (
              <button
                key={p.label}
                type="button"
                role="radio"
                aria-checked={i === preset}
                title={`[${p.values.join(", ")}]`}
                onClick={() => setPreset(i)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <code className="anim__input">a = [{ARRAY_SUM_PRESETS[preset].values.join(", ")}]</code>
        </>
      }
    />
  );
}
