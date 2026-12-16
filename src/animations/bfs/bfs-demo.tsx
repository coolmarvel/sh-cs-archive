"use client";

// BFS 장면. 그래프 시나리오: 위에 정점과 간선(찾은 간선은 edgeTo 나무로 굵게), 가운데 큐 띠, 아래 marked, distTo, edgeTo 배열 표.
// 미로 시나리오: 격자 칸에 거리 숫자, 오른쪽 범례, 아래 큐 띠, 마지막에 edgeTo 로 거꾸로 따라간 최단 경로.
// 코드 패널은 시나리오의 자바 코드이고 단계마다 지금 줄을 강조한다.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CODE,
  EDGES,
  GRID_COLS,
  GRID_GOAL,
  GRID_ROWS,
  GRID_START,
  LATE_CODE,
  NAMES,
  bfsFrames,
  cellName,
  isWall,
  type BfsScenario,
  type BfsState,
} from "./frames";
import {
  GRAPH_H,
  GRAPH_QUEUE_Y,
  GRID_CELL,
  GRID_H,
  GRID_QUEUE_Y,
  GRID_X,
  GRID_Y,
  LEGEND_X,
  NODE_POS,
  NODE_R,
  QUEUE_CELL,
  QUEUE_H,
  QUEUE_LABEL_X,
  TABLE_CELL,
  TABLE_LABEL_X,
  TABLE_ROW,
  TABLE_Y,
  VIEW_W,
  queueX,
  tableX,
} from "./layout";

export const SCENE_TEXT = {
  ko: {
    queue: "큐",
    front: "앞",
    back: "뒤",
    offers: (n: number) => `offer 횟수 ${n}`,
    start: "S 시작",
    goal: "G 목표",
    wall: "빗금 칸 = 벽",
    number: "숫자 = distTo",
    pathLen: (d: number) => `최단 경로 ${d}걸음`,
  },
  en: {
    queue: "queue",
    front: "front",
    back: "back",
    offers: (n: number) => `offer calls ${n}`,
    start: "S start",
    goal: "G goal",
    wall: "hatched = wall",
    number: "number = distTo",
    pathLen: (d: number) => `shortest path ${d} steps`,
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<BfsScenario, string>> = {
  ko: { basic: "기본", late: "꺼낼 때 표시하면", grid: "격자 미로" },
  en: { basic: "Basic", late: "Marking at dequeue", grid: "Grid maze" },
};

function QueueStrip({
  state,
  y,
  name,
  locale,
}: {
  state: BfsState;
  y: number;
  name: (v: number) => string;
  locale: Locale;
}) {
  const t = SCENE_TEXT[locale];
  const q = state.queue;
  const addedFrom = q.length - state.added.length;
  return (
    <g>
      <text className="stage-bfs-label" x={QUEUE_LABEL_X} y={y + 18}>
        {t.queue}
      </text>
      {q.length === 0 ? (
        <rect className="stage-bfs-qslot" x={queueX(0)} y={y} width={QUEUE_CELL} height={QUEUE_H} />
      ) : null}
      {q.map((v, i) => {
        const dup = q.indexOf(v) !== i || q.lastIndexOf(v) !== i;
        const cls = dup ? " stage-bfs-qcell--dup" : i >= addedFrom ? " stage-bfs-qcell--new" : "";
        return (
          <g key={`${i}-${v}`}>
            <rect
              className={`stage-bfs-qcell${cls}`}
              x={queueX(i)}
              y={y}
              width={QUEUE_CELL}
              height={QUEUE_H}
            />
            <text className="stage-bfs-qlabel" x={queueX(i) + QUEUE_CELL / 2} y={y + 18}>
              {name(v)}
            </text>
          </g>
        );
      })}
      {q.length > 0 ? (
        <>
          <text className="stage-bfs-end" x={queueX(0) + QUEUE_CELL / 2} y={y + QUEUE_H + 13}>
            {t.front}
          </text>
          {q.length > 1 ? (
            <text
              className="stage-bfs-end"
              x={queueX(q.length - 1) + QUEUE_CELL / 2}
              y={y + QUEUE_H + 13}
            >
              {t.back}
            </text>
          ) : null}
        </>
      ) : null}
    </g>
  );
}

function GraphStage({ state, locale, label }: { state: BfsState; locale: Locale; label: string }) {
  const t = SCENE_TEXT[locale];
  const late = state.scenario === "late";
  const name = (v: number) => NAMES[v];
  const treeEdge = (a: number, b: number) => state.edgeTo[a] === b || state.edgeTo[b] === a;
  const checkingEdge = (a: number, b: number) =>
    state.current !== null &&
    state.checking !== null &&
    ((a === state.current && b === state.checking) ||
      (b === state.current && a === state.checking));
  const rows: { key: string; label: string; value: (v: number) => string }[] = late
    ? [{ key: "marked", label: "marked", value: (v) => (state.marked[v] ? "T" : "F") }]
    : [
        { key: "marked", label: "marked", value: (v) => (state.marked[v] ? "T" : "F") },
        {
          key: "distTo",
          label: "distTo",
          value: (v) => (state.dist[v] === null ? "-" : String(state.dist[v])),
        },
        {
          key: "edgeTo",
          label: "edgeTo",
          value: (v) => (state.edgeTo[v] === null ? "-" : NAMES[state.edgeTo[v]!]),
        },
      ];
  return (
    <svg
      className="stage-svg stage-svg--tall"
      viewBox={`0 0 ${VIEW_W} ${GRAPH_H}`}
      role="img"
      aria-label={label}
    >
      {EDGES.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          className={`stage-bfs-edge${treeEdge(a, b) ? " stage-bfs-edge--tree" : ""}${checkingEdge(a, b) ? " stage-bfs-edge--check" : ""}`}
          x1={NODE_POS[a].x}
          y1={NODE_POS[a].y}
          x2={NODE_POS[b].x}
          y2={NODE_POS[b].y}
        />
      ))}
      {NAMES.map((n, v) => {
        const cls =
          v === state.current
            ? state.event === "again"
              ? " stage-bfs-node--again"
              : " stage-bfs-node--current"
            : state.finished[v]
              ? " stage-bfs-node--done"
              : state.marked[v] || state.queue.includes(v)
                ? " stage-bfs-node--queued"
                : "";
        return (
          <g key={n}>
            <circle
              className={`stage-bfs-node${cls}`}
              cx={NODE_POS[v].x}
              cy={NODE_POS[v].y}
              r={NODE_R}
            />
            {v === state.checking ? (
              <circle
                className="stage-bfs-ring"
                cx={NODE_POS[v].x}
                cy={NODE_POS[v].y}
                r={NODE_R + 5}
              />
            ) : null}
            <text className="stage-bfs-name" x={NODE_POS[v].x} y={NODE_POS[v].y + 6}>
              {n}
            </text>
          </g>
        );
      })}
      <QueueStrip state={state} y={GRAPH_QUEUE_Y} name={name} locale={locale} />
      {/* 배열 표: 머리 줄(정점 이름) + 코드의 배열들 */}
      {NAMES.map((n, v) => (
        <text key={n} className="stage-bfs-thead" x={tableX(v) + TABLE_CELL / 2} y={TABLE_Y + 15}>
          {n}
        </text>
      ))}
      {rows.map((row, r) => {
        const y = TABLE_Y + (r + 1) * TABLE_ROW;
        return (
          <g key={row.key}>
            <text className="stage-bfs-label" x={TABLE_LABEL_X} y={y + 15}>
              {row.label}
            </text>
            {NAMES.map((n, v) => {
              const fresh = state.added.includes(v) && (row.key !== "marked" || !late);
              return (
                <g key={n}>
                  <rect
                    className={`stage-bfs-tcell${fresh ? " stage-bfs-tcell--new" : ""}`}
                    x={tableX(v) + 2}
                    y={y}
                    width={TABLE_CELL - 4}
                    height={TABLE_ROW - 2}
                  />
                  <text className="stage-bfs-tvalue" x={tableX(v) + TABLE_CELL / 2} y={y + 15}>
                    {row.value(v)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
      {late ? (
        <text className="stage-bfs-label" x={TABLE_LABEL_X} y={TABLE_Y + 2 * TABLE_ROW + 24}>
          {t.offers(state.offers)}
        </text>
      ) : null}
    </svg>
  );
}

function GridStage({ state, locale, label }: { state: BfsState; locale: Locale; label: string }) {
  const t = SCENE_TEXT[locale];
  const center = (cell: number) => ({
    x: GRID_X + (cell % GRID_COLS) * GRID_CELL + GRID_CELL / 2,
    y: GRID_Y + Math.floor(cell / GRID_COLS) * GRID_CELL + GRID_CELL / 2,
  });
  const onPath = new Set(state.path ?? []);
  return (
    <svg
      className="stage-svg stage-svg--tall"
      viewBox={`0 0 ${VIEW_W} ${GRID_H}`}
      role="img"
      aria-label={label}
    >
      {Array.from({ length: GRID_ROWS * GRID_COLS }, (_, cell) => {
        const x = GRID_X + (cell % GRID_COLS) * GRID_CELL;
        const y = GRID_Y + Math.floor(cell / GRID_COLS) * GRID_CELL;
        const wall = isWall(cell);
        const cls = wall
          ? " stage-bfs-wall"
          : cell === state.current
            ? " stage-bfs-gcell--current"
            : onPath.has(cell)
              ? " stage-bfs-gcell--path"
              : state.marked[cell]
                ? " stage-bfs-gcell--seen"
                : "";
        const corner = cell === GRID_START ? "S" : cell === GRID_GOAL ? "G" : "";
        return (
          <g key={cell}>
            <rect
              className={`stage-bfs-gcell${cls}`}
              x={x}
              y={y}
              width={GRID_CELL}
              height={GRID_CELL}
            />
            {state.added.includes(cell) ? (
              <rect
                className="stage-bfs-gnew"
                x={x + 2}
                y={y + 2}
                width={GRID_CELL - 4}
                height={GRID_CELL - 4}
              />
            ) : null}
            {wall
              ? // 벽은 빗금: 칸 안에 대각선 세 줄
                [0.25, 0.5, 0.75].map((f) => (
                  <line
                    key={f}
                    className="stage-bfs-hatch"
                    x1={x + GRID_CELL * f}
                    y1={y}
                    x2={x}
                    y2={y + GRID_CELL * f}
                  />
                ))
              : null}
            {wall
              ? [0.25, 0.5, 0.75].map((f) => (
                  <line
                    key={`b${f}`}
                    className="stage-bfs-hatch"
                    x1={x + GRID_CELL}
                    y1={y + GRID_CELL * f}
                    x2={x + GRID_CELL * f}
                    y2={y + GRID_CELL}
                  />
                ))
              : null}
            {corner ? (
              <text className="stage-bfs-corner" x={x + 4} y={y + 12}>
                {corner}
              </text>
            ) : null}
          </g>
        );
      })}
      {/* 경로 선은 칸 위, 숫자 아래 (숫자를 가리지 않게) */}
      {state.path ? (
        <polyline
          className="stage-bfs-path"
          points={state.path.map((c) => `${center(c).x},${center(c).y}`).join(" ")}
        />
      ) : null}
      {Array.from({ length: GRID_ROWS * GRID_COLS }, (_, cell) =>
        !isWall(cell) && state.dist[cell] !== null ? (
          <text
            key={cell}
            className="stage-bfs-dist"
            x={GRID_X + (cell % GRID_COLS) * GRID_CELL + GRID_CELL / 2}
            y={GRID_Y + Math.floor(cell / GRID_COLS) * GRID_CELL + GRID_CELL / 2 + 7}
          >
            {state.dist[cell]}
          </text>
        ) : null,
      )}
      <text className="stage-bfs-legend" x={LEGEND_X} y={30}>
        {`${t.start} (${cellName(GRID_START)})`}
      </text>
      <text className="stage-bfs-legend" x={LEGEND_X} y={52}>
        {`${t.goal} (${cellName(GRID_GOAL)})`}
      </text>
      <text className="stage-bfs-legend" x={LEGEND_X} y={74}>
        {t.wall}
      </text>
      <text className="stage-bfs-legend" x={LEGEND_X} y={96}>
        {t.number}
      </text>
      {state.path ? (
        <text className="stage-bfs-legend stage-bfs-legend--path" x={LEGEND_X} y={130}>
          {t.pathLen(state.path.length - 1)}
        </text>
      ) : null}
      <QueueStrip state={state} y={GRID_QUEUE_Y} name={cellName} locale={locale} />
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e): "B | C D" 처럼 지금 정점과 큐, 끝나면 순서나 경로 길이 */
export function stageLabel(s: BfsState): string {
  const name = (v: number) => (s.scenario === "grid" ? cellName(v) : NAMES[v]);
  if (s.event === "done")
    return s.scenario === "grid"
      ? `done ${s.dist[GRID_GOAL]}`
      : `order ${s.order.map(name).join(" ")}`;
  if (s.event === "path") return `path ${s.path!.map(name).join(" ")}`;
  const q = s.queue.map(name).join(" ");
  return `${s.current === null ? "-" : name(s.current)} | ${q || "empty"}`;
}

export function BfsDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: BfsScenario[] = ["basic", "late", "grid"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => bfsFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "BFS: 큐에서 꺼낸 순서가 거리 순서"
      : "BFS: the queue hands out vertices in order of distance");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={scenario === "late" ? LATE_CODE : CODE}
      renderStage={(frame) =>
        frame.state.scenario === "grid" ? (
          <GridStage state={frame.state} locale={locale} label={stageLabel(frame.state)} />
        ) : (
          <GraphStage state={frame.state} locale={locale} label={stageLabel(frame.state)} />
        )
      }
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {scenarios.map((s, i) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={i === preset}
                onClick={() => setPreset(i)}
              >
                {keepText(SCENARIO_LABELS[locale][s])}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
