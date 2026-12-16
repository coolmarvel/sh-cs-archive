"use client";

// 동적 계획법 장면 (DSA-008). 표 하나를 칸마다 채운다: 메모 시나리오는 memo 한 행과 메모 없는 부른 수, 호출 스택,
// 배낭 표 시나리오는 물건 행 넷 x 용량 열 일곱, 1차원 시나리오는 dp 한 행과 그 칸을 마지막으로 고친 물건, 물건 칩.
// 채운 칸은 stage-checker-a, 기저 칸은 stage-checker-b 와 흐린 값, 빈 칸은 점선, 지금 적는 칸은 accent,
// 읽는 칸은 2px hover-edge 테두리, 거꾸로 따라가며 넣었다고 정한 칸은 success 면에 흰 값.
// 결과와 상태는 흰 글자 칩(stage-iso-chip). 움직임은 없다(칸 색과 값만 바뀐다).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CODE,
  COLS_LABEL,
  SCENARIOS,
  SCENARIO_LABELS,
  dpFrames,
  naiveCalls,
  stateLine,
  type DpState,
} from "./frames";
import {
  CALC1_Y,
  CALC2_Y,
  CELL_H,
  CELL_W,
  CHIP_H,
  COLS,
  HEAD_Y,
  LEGEND_BOX,
  MARGIN,
  SCENE_TEXT,
  TOP_Y,
  VIEW_W,
  afterLabelX,
  cellRole,
  cellX,
  cellY,
  chipW,
  colMid,
  geometry,
  itemChipLabel,
  itemChipXs,
  legendPositions,
  noteX,
  rowCount,
  stackText,
} from "./layout";

const chipClass = (kind: "active" | "committed" | "waiting" | "error" | "plain") =>
  kind === "plain" ? "stage-iso-chip" : `stage-iso-chip stage-iso-chip--${kind}`;

export function DpScene({ s, label, locale }: { s: DpState; label: string; locale: Locale }) {
  const t = SCENE_TEXT[locale];
  const g = geometry(s.scenario);
  const rows = rowCount(s.scenario);
  const labels = t.rowLabels(s.scenario);
  const legend = t.legend[s.scenario];
  const legendX = legendPositions(legend.map(([, text]) => text));
  const chip = t.chip(s);
  return (
    <svg
      className="stage-svg stage-svg--tall"
      viewBox={`0 0 ${VIEW_W} ${g.viewH}`}
      role="img"
      aria-label={label}
    >
      <text className="stage-sort-range" x={MARGIN} y={TOP_Y}>
        {t.context(s.scenario)}
      </text>
      <text className="stage-sort-count" x={VIEW_W - MARGIN} y={TOP_Y}>
        {t.counter(s)}
      </text>
      <text className="stage-sort-range" x={MARGIN} y={CALC1_Y}>
        {s.calc[0]}
      </text>
      <text className="stage-sort-range" x={MARGIN} y={CALC2_Y}>
        {s.calc[1]}
      </text>
      {/* 열 번호: 메모는 n, 배낭은 용량 c */}
      <text className="stage-dp-corner" x={MARGIN} y={HEAD_Y}>
        {COLS_LABEL[s.scenario]}
      </text>
      {Array.from({ length: COLS }, (_, c) => (
        <text key={`h${c}`} className="stage-sort-index" x={colMid(c)} y={HEAD_Y}>
          {c}
        </text>
      ))}
      {/* 표: 행 이름, 칸(rect) 바로 뒤에 값(text) */}
      {Array.from({ length: rows }, (_, r) => (
        <g key={`r${r}`}>
          <text className="stage-dp-label" x={MARGIN} y={cellY(r) + CELL_H / 2 + 4}>
            {labels[r]}
          </text>
          {Array.from({ length: COLS }, (_, c) => {
            const role = cellRole(s, r, c);
            const v = s.values[r][c];
            return (
              <g key={`c${r}-${c}`}>
                <rect
                  className={`stage-dp-cell${role === "filled" ? "" : ` stage-dp-cell--${role}`}`}
                  x={cellX(c)}
                  y={cellY(r)}
                  width={CELL_W}
                  height={CELL_H}
                />
                {v !== null && (
                  <text
                    className={`stage-dp-value${role === "base" ? " stage-dp-value--dim" : ""}`}
                    x={colMid(c)}
                    y={cellY(r) + CELL_H / 2 + 5}
                  >
                    {v}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      ))}
      {/* 메모: 메모 없는 재귀가 fib(k) 하나에 부르는 수, 호출 스택 */}
      {g.naiveY !== null && (
        <g>
          <text className="stage-sort-legend" x={MARGIN} y={g.naiveY}>
            {t.naive}
          </text>
          {Array.from({ length: COLS }, (_, c) => (
            <text key={`n${c}`} className="stage-dp-aux" x={colMid(c)} y={g.naiveY as number}>
              {naiveCalls(c)}
            </text>
          ))}
        </g>
      )}
      {g.stackY !== null && (
        <g>
          <text className="stage-sort-legend" x={MARGIN} y={g.stackY}>
            {t.stack}
          </text>
          <text className="stage-sort-range" x={afterLabelX(t.stack)} y={g.stackY}>
            {stackText(s)}
          </text>
        </g>
      )}
      {/* 1차원: 칸을 마지막으로 고친 물건, 물건 칩(지금 물건은 accent) */}
      {g.writerY !== null && (
        <g>
          <text className="stage-sort-legend" x={MARGIN} y={g.writerY}>
            {t.writer}
          </text>
          {s.writer.map((w, c) => (
            <text
              key={`w${c}`}
              className={w === null ? "stage-sort-index" : "stage-dp-aux"}
              x={colMid(c)}
              y={g.writerY as number}
            >
              {w ?? "-"}
            </text>
          ))}
        </g>
      )}
      {g.itemY !== null && (
        <g>
          <text className="stage-sort-legend" x={MARGIN} y={g.itemY + 14}>
            {t.items}
          </text>
          {itemChipXs(locale).map((x, i) => {
            const text = itemChipLabel(i);
            return (
              <g key={`i${i}`}>
                <rect
                  className={chipClass(s.item === i ? "active" : "plain")}
                  x={x}
                  y={g.itemY as number}
                  width={chipW(text)}
                  height={CHIP_H}
                />
                <text
                  className="stage-iso-chip-label"
                  x={x + chipW(text) / 2}
                  y={(g.itemY as number) + 14}
                >
                  {text}
                </text>
              </g>
            );
          })}
        </g>
      )}
      {/* 결과와 상태 칩 */}
      {chip && (
        <g>
          <rect
            className={chipClass(chip.kind)}
            x={MARGIN}
            y={g.chipY}
            width={chipW(chip.label)}
            height={CHIP_H}
          />
          <text
            className="stage-iso-chip-label"
            x={MARGIN + chipW(chip.label) / 2}
            y={g.chipY + 14}
          >
            {chip.label}
          </text>
          {chip.note && (
            <text className="stage-sort-range" x={noteX(chip.label)} y={g.chipY + 14}>
              {chip.note}
            </text>
          )}
        </g>
      )}
      {/* 범례 */}
      {legend.map(([role, text], k) => (
        <g key={role}>
          <rect
            className={`stage-dp-cell${role === "filled" ? "" : ` stage-dp-cell--${role}`}`}
            x={legendX[k]}
            y={g.legendY - LEGEND_BOX + 2}
            width={LEGEND_BOX}
            height={LEGEND_BOX}
          />
          <text className="stage-sort-legend" x={legendX[k] + LEGEND_BOX + 6} y={g.legendY}>
            {text}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function DynamicProgrammingDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const [si, setSi] = useState(useStillChoice());
  const scenario = SCENARIOS[si];
  const frames = useMemo(() => dpFrames(scenario, locale), [scenario, locale]);
  const heading =
    locale === "ko"
      ? "동적 계획법: 피보나치 메모, 0/1 배낭 표와 거꾸로 따라가기, 1차원 배열의 반복 방향"
      : "Dynamic programming: a Fibonacci memo, the 0/1 knapsack table and its walk back, and loop direction in a 1D array";
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={CODE[scenario]}
      renderStage={(frame) => (
        <DpScene s={frame.state} label={stateLine(frame.state)} locale={locale} />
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
