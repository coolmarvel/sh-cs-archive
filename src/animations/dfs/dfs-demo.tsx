"use client";

// DFS 장면 (DSA-002). BFS 장면과 같은 그래프 배치, 띠, 배열 표 부품(stage-bfs-*)을 쓰고
// 큐 대신 스택(호출 스택, ArrayDeque 스택, pathTo 의 덱)을 그린다. DFS 만의 색은 globals.css 의 stage-dfs-*.
import { useMemo, useState } from "react";
import { EDGES, NAMES } from "@/animations/bfs/frames";
import {
  NODE_POS,
  NODE_R,
  TABLE_CELL,
  TABLE_LABEL_X,
  TABLE_ROW,
  tableX,
} from "@/animations/bfs/layout";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import { CODE, dfsFrames, pathFrom, PATH_TARGET, type DfsScenario, type DfsState } from "./frames";
import {
  ORDER_Y,
  POST_Y,
  STRIP_CELL,
  STRIP_H,
  STRIP_LABEL_X,
  STRIP_Y,
  TABLE_Y,
  VIEW_H,
  VIEW_W,
  stripX,
} from "./layout";

export const SCENE_TEXT = {
  ko: {
    strip: { recursive: "호출 스택", stack: "스택", path: "path 덱" },
    bottom: "바닥",
    top: "꼭대기",
    front: "앞",
    order: "방문 순서",
    post: "끝난 순서",
    dfsRow: "DFS",
    bfsRow: "BFS",
  },
  en: {
    strip: { recursive: "call stack", stack: "stack", path: "path deque" },
    bottom: "bottom",
    top: "top",
    front: "front",
    order: "visit order",
    post: "finish order",
    dfsRow: "DFS",
    bfsRow: "BFS",
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<DfsScenario, string>> = {
  ko: { recursive: "재귀", stack: "스택 반복문", path: "길 비교" },
  en: { recursive: "Recursive", stack: "Stack loop", path: "Path vs BFS" },
};

const name = (v: number) => NAMES[v];
const onPath = (path: number[], a: number, b: number) =>
  path.some((v, i) => i > 0 && ((path[i - 1] === a && v === b) || (path[i - 1] === b && v === a)));

function DfsStage({ state, locale, label }: { state: DfsState; locale: Locale; label: string }) {
  const t = SCENE_TEXT[locale];
  const isPath = state.scenario === "path";
  const tree = (e: readonly (number | null)[] | null, a: number, b: number) =>
    !!e && (e[a] === b || e[b] === a);
  // 길 비교의 BFS 단계에서는 BFS 나무를, 그 밖에는 지금 edgeTo 의 나무를 굵게
  const showBfs = isPath && state.bfsEdgeTo !== null;
  const edgeClass = (a: number, b: number) => {
    const look =
      state.current !== null &&
      state.neighbor !== null &&
      ((a === state.current && b === state.neighbor) ||
        (b === state.current && a === state.neighbor));
    const inTree = showBfs ? tree(state.bfsEdgeTo, a, b) : tree(state.edgeTo, a, b);
    let cls = "stage-bfs-edge";
    if (inTree) cls += showBfs ? " stage-dfs-edge--bfs" : " stage-bfs-edge--tree";
    if (isPath && onPath(state.path, a, b)) cls += " stage-dfs-edge--path";
    if (look) cls += " stage-bfs-edge--check";
    return cls;
  };
  const onStack = (v: number) => state.strip.includes(v);
  const rows: {
    key: string;
    label: string;
    value: (v: number) => string;
    fresh: (v: number) => string;
  }[] = isPath
    ? [
        {
          key: "dfs",
          label: t.dfsRow,
          value: (v) => (state.edgeTo[v] === null ? "-" : name(state.edgeTo[v]!)),
          fresh: () => "",
        },
        {
          key: "bfs",
          label: t.bfsRow,
          value: (v) => (state.bfsEdgeTo?.[v] == null ? "-" : name(state.bfsEdgeTo[v]!)),
          fresh: () => "",
        },
      ]
    : [
        {
          key: "marked",
          label: "marked",
          value: (v) => (state.marked[v] ? "T" : "F"),
          fresh: (v) =>
            (state.event === "visit" || state.event === "pop") && v === state.current
              ? " stage-bfs-tcell--new"
              : "",
        },
        {
          key: "edgeTo",
          label: "edgeTo",
          value: (v) => (state.edgeTo[v] === null ? "-" : name(state.edgeTo[v]!)),
          fresh: (v) =>
            v === state.overwritten
              ? " stage-dfs-tcell--over"
              : v === state.changed
                ? " stage-bfs-tcell--new"
                : "",
        },
      ];
  const strip = state.strip;
  const isDeque = isPath;
  return (
    <svg
      className="stage-svg stage-svg--tall"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={label}
    >
      {EDGES.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          className={edgeClass(a, b)}
          x1={NODE_POS[a].x}
          y1={NODE_POS[a].y}
          x2={NODE_POS[b].x}
          y2={NODE_POS[b].y}
        />
      ))}
      {NAMES.map((nm, v) => {
        const cls =
          v === state.current
            ? " stage-bfs-node--current"
            : state.finished[v]
              ? " stage-bfs-node--done"
              : state.marked[v] || (!isPath && onStack(v))
                ? " stage-bfs-node--queued"
                : "";
        return (
          <g key={nm}>
            <circle
              className={`stage-bfs-node${cls}`}
              cx={NODE_POS[v].x}
              cy={NODE_POS[v].y}
              r={NODE_R}
            />
            {v === state.neighbor ? (
              <circle
                className="stage-bfs-ring"
                cx={NODE_POS[v].x}
                cy={NODE_POS[v].y}
                r={NODE_R + 5}
              />
            ) : null}
            {isPath && v === PATH_TARGET ? (
              <circle
                className="stage-dfs-target"
                cx={NODE_POS[v].x}
                cy={NODE_POS[v].y}
                r={NODE_R + 5}
              />
            ) : null}
            <text className="stage-bfs-name" x={NODE_POS[v].x} y={NODE_POS[v].y + 6}>
              {nm}
            </text>
          </g>
        );
      })}

      {/* 띠: 호출 스택, 스택, pathTo 의 덱. 왼쪽이 바닥(덱은 앞) */}
      <text className="stage-bfs-label" x={STRIP_LABEL_X} y={STRIP_Y + 18}>
        {t.strip[state.scenario]}
      </text>
      {strip.length === 0 ? (
        <rect
          className="stage-bfs-qslot"
          x={stripX(0)}
          y={STRIP_Y}
          width={STRIP_CELL}
          height={STRIP_H}
        />
      ) : null}
      {strip.map((v, i) => {
        const fresh =
          (state.event === "visit" || state.event === "push") && i === strip.length - 1
            ? " stage-bfs-qcell--new"
            : state.event === "walk" && i === 0
              ? " stage-bfs-qcell--new"
              : "";
        const dup =
          !isPath && strip.indexOf(v) !== strip.lastIndexOf(v) ? " stage-bfs-qcell--dup" : "";
        return (
          <g key={`${i}-${v}`}>
            <rect
              className={`stage-bfs-qcell${dup || fresh}`}
              x={stripX(i)}
              y={STRIP_Y}
              width={STRIP_CELL}
              height={STRIP_H}
            />
            <text className="stage-bfs-qlabel" x={stripX(i) + STRIP_CELL / 2} y={STRIP_Y + 18}>
              {name(v)}
            </text>
          </g>
        );
      })}
      {strip.length > 0 ? (
        isDeque ? (
          <text className="stage-bfs-end" x={stripX(0) + STRIP_CELL / 2} y={STRIP_Y + STRIP_H + 13}>
            {t.front}
          </text>
        ) : (
          <>
            {strip.length > 1 ? (
              <text
                className="stage-bfs-end"
                x={stripX(0) + STRIP_CELL / 2}
                y={STRIP_Y + STRIP_H + 13}
              >
                {t.bottom}
              </text>
            ) : null}
            <text
              className="stage-bfs-end"
              x={stripX(strip.length - 1) + STRIP_CELL / 2}
              y={STRIP_Y + STRIP_H + 13}
            >
              {t.top}
            </text>
          </>
        )
      ) : null}

      {/* 배열 표 */}
      {NAMES.map((nm, v) => (
        <text key={nm} className="stage-bfs-thead" x={tableX(v) + TABLE_CELL / 2} y={TABLE_Y + 15}>
          {nm}
        </text>
      ))}
      {rows.map((row, r) => {
        const y = TABLE_Y + (r + 1) * TABLE_ROW;
        return (
          <g key={row.key}>
            <text className="stage-bfs-label" x={TABLE_LABEL_X} y={y + 15}>
              {row.label}
            </text>
            {NAMES.map((nm, v) => (
              <g key={nm}>
                <rect
                  className={`stage-bfs-tcell${row.fresh(v)}`}
                  x={tableX(v) + 2}
                  y={y}
                  width={TABLE_CELL - 4}
                  height={TABLE_ROW - 2}
                />
                <text className="stage-bfs-tvalue" x={tableX(v) + TABLE_CELL / 2} y={y + 15}>
                  {row.value(v)}
                </text>
              </g>
            ))}
          </g>
        );
      })}

      {isPath ? (
        <>
          <text className="stage-bfs-label" x={TABLE_LABEL_X} y={ORDER_Y}>
            {`DFS: ${pathFrom(state.edgeTo, PATH_TARGET).map(name).join(" ")}`}
          </text>
          {state.bfsEdgeTo ? (
            <text className="stage-bfs-label" x={TABLE_LABEL_X} y={POST_Y}>
              {`BFS: ${pathFrom(state.bfsEdgeTo, PATH_TARGET).map(name).join(" ")}`}
            </text>
          ) : null}
        </>
      ) : (
        <>
          <text className="stage-bfs-label" x={TABLE_LABEL_X} y={ORDER_Y}>
            {`${t.order} ${state.order.map(name).join(" ") || "-"}`}
          </text>
          {state.scenario === "recursive" ? (
            <text className="stage-bfs-label" x={TABLE_LABEL_X} y={POST_Y}>
              {`${t.post} ${state.post.map(name).join(" ") || "-"}`}
            </text>
          ) : null}
        </>
      )}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e): "visit D | A B D", "push B over", "end A C D E B", "path A B D C" */
export function stageLabel(s: DfsState): string {
  const st = s.strip.map(name).join(" ");
  switch (s.event) {
    case "start":
      return `start | ${st}`;
    case "visit":
    case "skip":
    case "done":
      return `${s.event} ${s.event === "skip" ? name(s.neighbor!) : name(s.current ?? s.order.at(-1)!)} | ${st}`;
    case "push":
      return `push ${name(s.neighbor!)}${s.overwritten !== null ? " over" : ""} | ${st}`;
    case "pop":
    case "popSkip":
      return `${s.event} ${name(s.current!)} | ${st}`;
    case "tree":
    case "walk":
      return `${s.event} | ${st}`;
    case "bfs":
      return `bfs path ${st}`;
    case "end":
      return s.scenario === "path"
        ? `end path ${st}`
        : `end ${s.order.map(name).join(" ")}${s.post.length ? ` post ${s.post.map(name).join(" ")}` : ""}`;
  }
}

export function DfsDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: DfsScenario[] = ["recursive", "stack", "path"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => dfsFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "DFS: 한 갈래를 끝까지 가고 돌아온다"
      : "DFS: follow one branch to the end, then back up");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={CODE[scenario]}
      renderStage={(frame) => (
        <DfsStage state={frame.state} locale={locale} label={stageLabel(frame.state)} />
      )}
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
