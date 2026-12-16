"use client";

// 배열 합 예제의 장면. 칸은 SVG viewBox 좌표로 배치하고, 포인터 i 의 이동만 Motion 으로 움직인다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { ARRAY_SUM_CODE, ARRAY_SUM_PRESETS, arraySumFrames, type ArraySumState } from "./frames";

// 무대 기하(viewBox 단위). 화면 크기에 맞춰 SVG 가 비율대로 줄어든다.
const CELL = 48;
const GAP = 8;
const PAD = 24;
const ROW_Y = 56;

function cellX(index: number): number {
  return PAD + index * (CELL + GAP);
}

function ArraySumStage({ state, label }: { state: ArraySumState; label: string }) {
  const width = Math.max(cellX(state.values.length) + PAD, 320);
  const pointerX = state.index === null ? null : cellX(state.index) + CELL / 2;

  return (
    <svg className="stage-svg" viewBox={`0 0 ${width} 200`} role="img" aria-label={label}>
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
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const values = ARRAY_SUM_PRESETS[preset];
  const frames = useMemo(() => arraySumFrames(values, locale), [values, locale]);
  const ko = locale === "ko";

  return (
    <StepPlayer
      // 입력을 바꾸면 재생기를 새로 만들어 처음 단계부터 시작한다
      key={preset}
      title={ko ? "배열의 합 구하기" : "Sum of an array"}
      frames={frames}
      code={ARRAY_SUM_CODE}
      renderStage={(frame) => (
        <ArraySumStage
          state={frame.state}
          label={
            ko
              ? `배열 [${frame.state.values.join(", ")}], 현재 합계 ${frame.state.sum}`
              : `Array [${frame.state.values.join(", ")}], current sum ${frame.state.sum}`
          }
        />
      )}
      options={
        <>
          <span className="anim__option-label">{m.input}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.inputSelect}>
            {ARRAY_SUM_PRESETS.map((p, i) => (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={i === preset}
                title={`[${p.join(", ")}]`}
                onClick={() => setPreset(i)}
              >
                {m.input} {i + 1}
              </button>
            ))}
          </div>
          <code className="anim__input">a = [{values.join(", ")}]</code>
        </>
      }
    />
  );
}
