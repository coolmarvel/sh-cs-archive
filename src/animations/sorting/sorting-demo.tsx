"use client";

// 병합 정렬과 퀵 정렬 장면 (DSA-005). 배열 여섯 칸, 값이 5 인 두 원소는 a, b 이름표. 병합 정렬은 보조 배열과
// 손가락 i, j, k 를, 퀵 정렬은 기준(warning), 기준보다 작은 무리(accent), 제자리(success), 경계 i 와 지금 칸 j 를
// 그린다. 퀵 정렬의 바꾸기만 Motion 으로 두 칸이 자리를 바꾼다(원소마다 열쇠). 코드 패널은 레슨의 merge,
// partition 과 같은 줄이다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CODE,
  SORT_TEXT,
  listText,
  sortFrames,
  type Item,
  type SortScenario,
  type SortState,
} from "./frames";
import {
  ARRAY_Y,
  AUX_Y,
  BRACKET_Y,
  CALL_H,
  CALL_STEP,
  CALL_Y,
  CELL_H,
  CELL_W,
  FINGER_Y,
  INDEX_Y,
  I_Y,
  J_Y,
  K_Y,
  LEGEND_BOX,
  LEGEND_Y,
  MARGIN,
  N,
  TITLE_Y,
  VIEW_H,
  VIEW_W,
  cellX,
} from "./layout";

export const SCENARIO_LABELS: Record<Locale, Record<SortScenario, string>> = {
  ko: { merge: "병합 정렬", quick: "퀵 정렬", sorted: "이미 정렬된 입력" },
  en: { merge: "Merge sort", quick: "Quick sort", sorted: "Already sorted input" },
};

export const LEGEND: Record<Locale, Record<"merge" | "quick", [string, string][]>> = {
  ko: {
    merge: [
      ["written", "이번 합치기가 쓴 칸"],
      ["stale", "아직 안 쓴 칸"],
      ["call", "호출 중인 구간"],
    ],
    quick: [
      ["pivot", "기준"],
      ["small", "기준보다 작은 무리"],
      ["placed", "제자리"],
      ["call", "호출 중인 구간"],
    ],
  },
  en: {
    merge: [
      ["written", "this merge wrote"],
      ["stale", "not yet written"],
      ["call", "active calls"],
    ],
    quick: [
      ["pivot", "pivot"],
      ["small", "smaller group"],
      ["placed", "in place"],
      ["call", "active calls"],
    ],
  },
};

const SPRING = { type: "spring", stiffness: 240, damping: 26 } as const;

/** 글자 폭 어림 (한글 1em, 그 밖 0.6em) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

/** 범례 항목의 x: 네모, 6 띄고 글자, 14 띄고 다음 항목 */
export function legendPositions(texts: readonly string[]): number[] {
  const xs: number[] = [];
  let x = MARGIN;
  for (const text of texts) {
    xs.push(x);
    x += LEGEND_BOX + 6 + textW(text, 11) + 14;
  }
  return xs;
}

/** 맨 위 왼쪽: 지금 구간 */
export function rangeText(s: SortState): string {
  if (s.lo === null || s.hi === null) return "";
  return s.scenario === "merge"
    ? `merge(${s.lo}, ${s.mid}, ${s.hi})`
    : `partition [${s.lo}, ${s.hi})`;
}

/** 맨 위 오른쪽: 비교 누계와 분할 깊이 */
export function countText(s: SortState, locale: Locale): string {
  const t = SORT_TEXT[locale];
  return s.scenario === "merge" || s.depth === 0
    ? t.compares(s.compares)
    : `${t.compares(s.compares)}, ${t.depth(s.depth)}`;
}

/** 배열 칸 i 의 역할 */
export function cellRole(s: SortState, i: number): string {
  const inRange = s.lo !== null && s.hi !== null && i >= s.lo && i < s.hi;
  if (s.scenario === "merge") {
    if (s.lo === null) return "plain";
    if (!inRange) return "out";
    return s.written.includes(i) ? "written" : "stale";
  }
  // 기준을 놓는 단계에서도 기준 색을 먼저 보이고, 다음 단계부터 제자리 색
  if (inRange && i === s.pivot) return "pivot";
  if (s.placed.includes(i)) return "placed";
  if (s.lo === null) return "plain";
  if (!inRange) return "out";
  if (s.i !== null && i < s.i) return "small";
  return "plain";
}

function Cell({ item, role, focus }: { item: Item; role: string; focus: boolean }) {
  return (
    <>
      <rect
        className={`stage-sort-cell stage-sort-cell--${role}${focus ? " stage-sort-cell--focus" : ""}`}
        width={CELL_W - 4}
        height={CELL_H}
      />
      <text
        className={`stage-sort-value${role === "stale" || role === "out" || role === "used" ? " stage-sort-value--dim" : ""}`}
        x={(CELL_W - 4) / 2}
        y={CELL_H / 2 + 6}
      >
        {item.v}
      </text>
      {item.tag && (
        <text className="stage-sort-tag" x={CELL_W - 10} y={CELL_H - 6}>
          {item.tag}
        </text>
      )}
    </>
  );
}

function Scene({ s, label, locale }: { s: SortState; label: string; locale: Locale }) {
  const merge = s.scenario === "merge";
  const legend = LEGEND[locale][merge ? "merge" : "quick"];
  const legendX = legendPositions(legend.map(([, text]) => text));
  return (
    <svg className="stage-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={label}>
      <text className="stage-sort-range" x={MARGIN} y={TITLE_Y}>
        {rangeText(s)}
      </text>
      <text className="stage-sort-count" x={VIEW_W - MARGIN} y={TITLE_Y}>
        {countText(s, locale)}
      </text>
      {/* 구간 괄호 (병합 정렬은 가운데 mid 눈금도) */}
      {s.lo !== null && s.hi !== null && (
        <g>
          <path
            className="stage-sort-bracket"
            d={`M${cellX(s.lo) + 2} ${BRACKET_Y + 8} V${BRACKET_Y} H${cellX(s.hi) - 6} V${BRACKET_Y + 8}`}
          />
          {merge && s.mid !== null && (
            <line
              className="stage-sort-bracket"
              x1={cellX(s.mid) - 2}
              x2={cellX(s.mid) - 2}
              y1={BRACKET_Y}
              y2={BRACKET_Y + 8}
            />
          )}
        </g>
      )}
      {/* 배열 */}
      {s.a.map((item, i) => {
        const role = cellRole(s, i);
        const focus = merge ? i === s.k : i === s.j;
        return (
          <motion.g
            key={merge ? `p${i}` : `id${item.id}`}
            initial={false}
            animate={{ x: cellX(i) + 2, y: ARRAY_Y }}
            transition={SPRING}
          >
            <Cell item={item} role={role} focus={focus} />
          </motion.g>
        );
      })}
      {Array.from({ length: N }, (_, i) => (
        <text key={`ix${i}`} className="stage-sort-index" x={cellX(i) + CELL_W / 2} y={INDEX_Y}>
          {i}
        </text>
      ))}
      {merge && s.k !== null && (
        <text className="stage-sort-pointer" x={cellX(s.k) + CELL_W / 2} y={K_Y}>
          k
        </text>
      )}
      {/* 병합 정렬: 보조 배열과 손가락 */}
      {merge && s.aux && (
        <g>
          <text className="stage-sort-aux-label" x={cellX(0) - 4} y={AUX_Y + CELL_H / 2 + 4}>
            aux
          </text>
          {s.aux.map((item, i) => {
            if (!item) return null;
            const used =
              (s.i !== null && s.mid !== null && i < s.mid && i < s.i) ||
              (s.j !== null && s.mid !== null && i >= s.mid && i < s.j);
            return (
              <g key={`aux${i}`} transform={`translate(${cellX(i) + 2} ${AUX_Y})`}>
                <Cell item={item} role={used ? "used" : "aux"} focus={false} />
              </g>
            );
          })}
          {s.mid !== null && (
            <line
              className="stage-sort-divider"
              x1={cellX(s.mid)}
              x2={cellX(s.mid)}
              y1={AUX_Y - 4}
              y2={AUX_Y + CELL_H + 4}
            />
          )}
          {s.i !== null && s.mid !== null && s.i < s.mid && (
            <text className="stage-sort-pointer" x={cellX(s.i) + CELL_W / 2} y={FINGER_Y}>
              i
            </text>
          )}
          {s.j !== null && s.hi !== null && s.j < s.hi && (
            <text className="stage-sort-pointer" x={cellX(s.j) + CELL_W / 2} y={FINGER_Y}>
              j
            </text>
          )}
        </g>
      )}
      {/* 퀵 정렬: 경계 i 와 지금 칸 j */}
      {!merge && s.i !== null && s.lo !== null && (
        <g>
          <line
            className="stage-sort-boundary"
            x1={cellX(s.i)}
            x2={cellX(s.i)}
            y1={ARRAY_Y - 6}
            y2={ARRAY_Y + CELL_H + 6}
          />
          <text className="stage-sort-pointer" x={cellX(s.i)} y={I_Y}>
            i
          </text>
        </g>
      )}
      {!merge && s.j !== null && (
        <text className="stage-sort-pointer" x={cellX(s.j) + CELL_W / 2} y={J_Y}>
          j
        </text>
      )}
      {/* 살아 있는 재귀 호출: 바깥 호출부터 한 줄씩, 맨 아래 줄이 지금 호출. 왼쪽 숫자는 깊이 */}
      {s.calls.map(([lo, hi], d) => {
        const y = CALL_Y[merge ? "merge" : "quick"] + d * CALL_STEP;
        const current = d === s.calls.length - 1;
        return (
          <g key={`call${d}`}>
            <text className="stage-sort-index stage-sort-depth" x={cellX(0) - 6} y={y + CALL_H}>
              {d + 1}
            </text>
            <rect
              className={`stage-sort-call${current ? " stage-sort-call--current" : ""}`}
              x={cellX(lo) + 2}
              y={y}
              width={cellX(hi) - cellX(lo) - 4}
              height={CALL_H}
            />
          </g>
        );
      })}
      {legend.map(([role, text], n) => {
        const x = legendX[n];
        return (
          <g key={role}>
            <rect
              className={
                role === "call"
                  ? "stage-sort-call stage-sort-call--current"
                  : `stage-sort-cell stage-sort-cell--${role}`
              }
              x={x}
              y={
                role === "call"
                  ? LEGEND_Y - LEGEND_BOX + 2 + (LEGEND_BOX - CALL_H) / 2
                  : LEGEND_Y - LEGEND_BOX + 2
              }
              width={LEGEND_BOX}
              height={role === "call" ? CALL_H : LEGEND_BOX}
            />
            <text className="stage-sort-legend" x={x + LEGEND_BOX + 6} y={LEGEND_Y}>
              {text}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e) */
export function stageLabel(s: SortState): string {
  const range = s.lo !== null ? `[${s.lo}, ${s.hi})` : "-";
  const depth = s.scenario !== "merge" && s.depth > 0 ? ` depth ${s.depth}` : "";
  return `${listText(s.a)} | ${range} | compares ${s.compares}${depth}`;
}

export function SortDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: SortScenario[] = ["merge", "quick", "sorted"];
  const [si, setSi] = useState(useStillChoice());
  const scenario = scenarios[si];
  const frames = useMemo(() => sortFrames(scenario, locale), [scenario, locale]);
  const heading =
    locale === "ko"
      ? "병합 정렬과 퀵 정렬: 같은 배열, 같은 두 5"
      : "Merge sort and quick sort: the same array, the same two 5s";
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={CODE[scenario]}
      renderStage={(frame) => (
        <Scene s={frame.state} label={stageLabel(frame.state)} locale={locale} />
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
