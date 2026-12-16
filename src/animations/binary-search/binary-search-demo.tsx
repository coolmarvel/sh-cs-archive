"use client";

// 이진 탐색 장면 (DSA-007). 정렬된 15칸 배열, 후보 구간 괄호, 칸 아래 견줌 기호와 인덱스, lo, mid, hi 포인터,
// 남은 후보 수의 기록, 돌려준 값. 후보는 기본 칸, 후보 밖은 어두운 칸과 흐린 값, 지금 mid 는 accent, 찾은 칸은
// success 바탕(흰 글자). 반열린 구간 시나리오(lowerBound, upperBound)는 끝 자리 a.length 를 점선 칸으로 보인다.
// 포인터만 Motion 으로 미끄러진다. 코드 패널은 레슨의 binarySearch, lowerBound, upperBound 와 같은 줄이다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CODE,
  REL_TEXT,
  SCENARIOS,
  SCENARIO_LABELS,
  calcText,
  callText,
  searchFrames,
  stateLine,
  type SearchState,
} from "./frames";
import {
  BRACKET_LEG,
  BRACKET_Y,
  CALC_Y,
  CALL_Y,
  CELL_H,
  CELL_W,
  CELL_Y,
  CHIP_H,
  CHIP_Y,
  INDEX_Y,
  LEFT_Y,
  LEGEND_BOX,
  LEGEND_Y,
  MARGIN,
  NOTE_Y,
  POINTER_Y,
  REL_Y,
  SCENE_TEXT,
  VIEW_H,
  VIEW_W,
  cellX,
  chipW,
  gapX,
  leftValueX,
  legendPositions,
  noteX,
  slotMid,
} from "./layout";

export type CellRole = "cand" | "out" | "mid" | "found" | "ghost";

const SPRING = { type: "spring", stiffness: 260, damping: 28 } as const;

/** 칸 i 의 역할. 15 번 자리(a.length)는 반열린 구간 시나리오에서만 그리는 끝 자리 */
export function cellRole(s: SearchState, i: number): CellRole {
  if (i >= s.a.length) return "ghost";
  if (s.phase === "found" && i === s.mid) return "found";
  if (i === s.mid && (s.phase === "mid" || s.phase === "move")) return "mid";
  const inside = s.kind === "search" ? i >= s.lo && i <= s.hi : i >= s.lo && i < s.hi;
  return inside ? "cand" : "out";
}

/** 후보 구간 괄호의 왼쪽, 오른쪽 x. 후보가 비면 null */
export function bracketSpan(s: SearchState): [number, number] | null {
  const last = s.kind === "search" ? s.hi : s.hi - 1;
  if (last < s.lo) return null;
  return [cellX(s.lo), cellX(last) + CELL_W];
}

/** 돌려준 값 칩 옆 보조 글자: 넣을 자리, 같은 값의 칸 범위, 개수 */
export function resultNote(s: SearchState, locale: Locale): string {
  const t = SCENE_TEXT[locale];
  if (s.result === null) return "";
  if (s.kind === "search") {
    if (s.result < 0) return t.insertion(s.boundary as number);
    const first = s.a.indexOf(s.key);
    const last = s.a.lastIndexOf(s.key);
    return last > first ? t.run(s.key, first, last) : "";
  }
  if (s.kind === "upper") {
    const lower = s.a.filter((v) => v < s.key).length;
    return t.count(s.result, lower);
  }
  return "";
}

/** 포인터 줄에 그릴 것: [이름, 칸 번호]. 범위 밖(-1 같은)은 그리지 않는다 */
export function pointers(s: SearchState): ["lo" | "mid" | "hi", number][] {
  const out: ["lo" | "mid" | "hi", number][] = [];
  const max = s.kind === "search" ? s.a.length - 1 : s.a.length;
  if (s.lo >= 0 && s.lo <= max) out.push(["lo", s.lo]);
  if (s.mid !== null && (s.phase === "mid" || s.phase === "move" || s.phase === "found"))
    out.push(["mid", s.mid]);
  if (s.hi >= 0 && s.hi <= max) out.push(["hi", s.hi]);
  return out;
}

function Scene({ s, label, locale }: { s: SearchState; label: string; locale: Locale }) {
  const t = SCENE_TEXT[locale];
  const slots = s.kind === "search" ? s.a.length : s.a.length + 1;
  const span = bracketSpan(s);
  const legendX = legendPositions(t.legend.map(([, text]) => text));
  const returns = s.result === null ? "" : t.returns(s.result);
  const note = resultNote(s, locale);
  return (
    <svg
      className="stage-svg stage-svg--tall"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={label}
    >
      <text className="stage-sort-range" x={MARGIN} y={CALL_Y}>
        {callText(s)}
      </text>
      <text className="stage-sort-count" x={VIEW_W - MARGIN} y={CALL_Y}>
        {t.probes(s.probes)}
      </text>
      <text className="stage-sort-range" x={MARGIN} y={CALC_Y}>
        {calcText(s)}
      </text>
      {/* 후보 구간 괄호 */}
      {span && (
        <path
          className="stage-sort-bracket"
          d={`M${span[0]} ${BRACKET_Y + BRACKET_LEG} V${BRACKET_Y} H${span[1]} V${BRACKET_Y + BRACKET_LEG}`}
        />
      )}
      {/* 배열 칸: 칸(rect) 바로 뒤에 값(text) */}
      {Array.from({ length: slots }, (_, i) => {
        const role = cellRole(s, i);
        return (
          <g key={`c${i}`}>
            <rect
              className={`stage-bs-cell${role === "cand" ? "" : ` stage-bs-cell--${role}`}`}
              x={cellX(i)}
              y={CELL_Y}
              width={CELL_W}
              height={CELL_H}
            />
            {role !== "ghost" && (
              <text
                className={`stage-bs-value${role === "out" ? " stage-bs-value--dim" : ""}`}
                x={slotMid(i)}
                y={CELL_Y + CELL_H / 2 + 5}
              >
                {s.a[i]}
              </text>
            )}
          </g>
        );
      })}
      {/* 넣을 자리, 경계: 칸 사이 세로선 */}
      {s.boundary !== null && (
        <line
          className="stage-sort-boundary"
          x1={gapX(s.boundary)}
          x2={gapX(s.boundary)}
          y1={CELL_Y - 6}
          y2={CELL_Y + CELL_H + 6}
        />
      )}
      {/* 칸 아래 견줌 기호 */}
      {s.rel.map((r, i) =>
        r === null ? null : (
          <text
            key={`r${i}`}
            className={`stage-bs-rel${r === "eq" ? " stage-bs-rel--eq" : ""}`}
            x={slotMid(i)}
            y={REL_Y}
          >
            {REL_TEXT[r]}
          </text>
        ),
      )}
      {Array.from({ length: slots }, (_, i) => (
        <text key={`i${i}`} className="stage-sort-index" x={slotMid(i)} y={INDEX_Y}>
          {i}
        </text>
      ))}
      {/* lo, mid, hi: 한 줄에 하나, 칸 사이를 미끄러진다 */}
      {pointers(s).map(([name, i]) => (
        <motion.text
          key={name}
          className="stage-sort-pointer"
          initial={false}
          animate={{ x: slotMid(i) }}
          transition={SPRING}
          y={POINTER_Y[name]}
        >
          {name}
        </motion.text>
      ))}
      {/* 남은 후보 수의 기록 */}
      <text className="stage-sort-legend" x={MARGIN} y={LEFT_Y}>
        {t.left}
      </text>
      <text className="stage-sort-range" x={leftValueX(locale)} y={LEFT_Y}>
        {s.left.join(" -> ")}
      </text>
      {/* 돌려준 값 */}
      {returns && (
        <g>
          <rect
            className="stage-iso-chip stage-iso-chip--active"
            x={MARGIN}
            y={CHIP_Y}
            width={chipW(returns)}
            height={CHIP_H}
          />
          <text className="stage-iso-chip-label" x={MARGIN + chipW(returns) / 2} y={CHIP_Y + 14}>
            {returns}
          </text>
          {note && (
            <text className="stage-sort-range" x={noteX(returns)} y={CHIP_Y + 14}>
              {note}
            </text>
          )}
        </g>
      )}
      {/* 범례 */}
      {t.legend.map(([role, text], k) => (
        <g key={role}>
          <rect
            className={`stage-bs-cell${role === "cand" ? "" : ` stage-bs-cell--${role}`}`}
            x={legendX[k]}
            y={LEGEND_Y - LEGEND_BOX + 2}
            width={LEGEND_BOX}
            height={LEGEND_BOX}
          />
          <text className="stage-sort-legend" x={legendX[k] + LEGEND_BOX + 6} y={LEGEND_Y}>
            {text}
          </text>
        </g>
      ))}
      <text className="stage-sort-legend" x={MARGIN} y={NOTE_Y}>
        {t.note}
      </text>
    </svg>
  );
}

export function BinarySearchDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const [si, setSi] = useState(useStillChoice());
  const scenario = SCENARIOS[si];
  const frames = useMemo(() => searchFrames(scenario, locale), [scenario, locale]);
  const heading =
    locale === "ko"
      ? "이진 탐색: 있는 키, 없는 키, 같은 값 여럿, lowerBound 와 upperBound"
      : "Binary search: a present key, a missing key, a repeated value, lowerBound and upperBound";
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={CODE[scenario]}
      renderStage={(frame) => (
        <Scene s={frame.state} label={stateLine(frame.state)} locale={locale} />
      )}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {SCENARIOS.map((sc, i) => (
              <button
                key={sc}
                type="button"
                role="radio"
                aria-checked={i === si}
                onClick={() => setSi(i)}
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
