"use client";

// 다익스트라 장면 (DSA-003). BFS, DFS 장면과 같은 그래프 자리와 부품(stage-bfs-*, stage-dfs-*)을 쓰고
// 간선 옆에 무게, 가운데 띠에 우선순위 큐(꺼낸 항목이 맨 왼쪽), 아래 표에 distTo 와 edgeTo 를 그린다.
// 다익스트라만의 색과 글자는 globals.css 의 stage-dj-*.
import { useMemo, useState } from "react";
import { NAMES } from "@/animations/bfs/frames";
import {
  NODE_POS,
  NODE_R,
  TABLE_CELL,
  TABLE_LABEL_X,
  TABLE_ROW,
  tableX,
} from "@/animations/bfs/layout";
import {
  ORDER_Y,
  POST_Y,
  STRIP_H,
  STRIP_LABEL_X,
  STRIP_Y,
  TABLE_Y,
  VIEW_H,
  VIEW_W,
} from "@/animations/dfs/layout";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CODE,
  dijkstraFrames,
  NEG_EDGES,
  pathWeight,
  TARGET,
  W_EDGES,
  pathTo,
  type DjScenario,
  type DjState,
  type Entry,
} from "./frames";
import { ARROW_LEN, PQ_CELL, W_BOX_H, W_BOX_W, pqX } from "./layout";

export const SCENE_TEXT = {
  ko: {
    pq: "우선순위 큐",
    front: "앞",
    polled: "꺼냄",
    empty: "비었음",
    order: "확정 순서",
    counts: (polls: number, stale: number) => `꺼냄 ${polls}, 낡은 항목 ${stale}`,
    truth: "실제 최단 거리",
    bfsRow: "BFS",
    djRow: "다익스트라",
    pathLine: (who: string, path: string, edges: number, weight: number) =>
      `${who}: ${path}, 간선 ${edges}, 무게 ${weight}`,
  },
  en: {
    pq: "pq",
    front: "front",
    polled: "polled",
    empty: "empty",
    order: "settled",
    counts: (polls: number, stale: number) => `polls ${polls}, stale ${stale}`,
    truth: "true distances",
    bfsRow: "BFS",
    djRow: "Dijkstra",
    pathLine: (who: string, path: string, edges: number, weight: number) =>
      `${who}: ${path}, ${edges} edges, weight ${weight}`,
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<DjScenario, string>> = {
  ko: { basic: "기본", bfsVs: "BFS 와 비교", negative: "음수 간선" },
  en: { basic: "Basic", bfsVs: "Versus BFS", negative: "Negative edge" },
};

const name = (v: number) => NAMES[v];
const inf = (d: number | null) => (d === null ? "∞" : String(d));
const entryText = ([d, v]: Entry) => `(${d},${name(v)})`;
const sameEntry = (a: Entry | null, b: Entry) => !!a && a[0] === b[0] && a[1] === b[1];
const onPath = (path: readonly number[], a: number, b: number) =>
  path.some((v, i) => i > 0 && ((path[i - 1] === a && v === b) || (path[i - 1] === b && v === a)));

/** 방향 간선의 화살촉: 끝 정점 원 바깥에 꼭짓점 */
function arrow(a: number, b: number) {
  const p = NODE_POS[a];
  const q = NODE_POS[b];
  const len = Math.hypot(q.x - p.x, q.y - p.y);
  const ux = (q.x - p.x) / len;
  const uy = (q.y - p.y) / len;
  const tip = { x: q.x - ux * (NODE_R + 2), y: q.y - uy * (NODE_R + 2) };
  const base = { x: tip.x - ux * ARROW_LEN, y: tip.y - uy * ARROW_LEN };
  const half = ARROW_LEN * 0.55;
  const points = [
    [tip.x, tip.y],
    [base.x - uy * half, base.y + ux * half],
    [base.x + uy * half, base.y - ux * half],
  ]
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  return { points, base };
}

function DijkstraStage({
  state,
  locale,
  label,
}: {
  state: DjState;
  locale: Locale;
  label: string;
}) {
  const t = SCENE_TEXT[locale];
  const directed = state.scenario === "negative";
  const vs = state.scenario === "bfsVs";
  const edges = directed ? NEG_EDGES : W_EDGES;
  const vertices = NAMES.slice(0, state.n);
  // 지금 보이는 나무: BFS 와 비교의 앞 단계는 BFS 나무(초록), 그 밖에는 edgeTo 나무(파랑)
  const showBfs = vs && !state.showDijkstra;
  const inTree = (a: number, b: number) => {
    const e = showBfs ? state.bfsEdgeTo : state.edgeTo;
    if (!e) return false;
    return directed ? e[b] === a : e[b] === a || e[a] === b;
  };
  const edgeClass = (a: number, b: number) => {
    const look =
      state.current !== null &&
      state.neighbor !== null &&
      ((a === state.current && b === state.neighbor) ||
        (!directed && b === state.current && a === state.neighbor));
    let cls = "stage-bfs-edge";
    if (inTree(a, b)) cls += showBfs ? " stage-dfs-edge--bfs" : " stage-bfs-edge--tree";
    if (onPath(state.path, a, b)) cls += " stage-dfs-edge--path";
    if (look) cls += " stage-bfs-edge--check";
    return cls;
  };
  const wrong = (v: number) => state.truth !== null && state.dist[v] !== state.truth[v];
  const strip: { entry: Entry; polled: boolean }[] = [
    ...(state.polled ? [{ entry: state.polled, polled: true }] : []),
    ...state.pq.map((entry) => ({ entry, polled: false })),
  ];
  const rows = vs
    ? [
        {
          key: "bfs",
          label: t.bfsRow,
          value: (v: number) => edgeName(state.bfsEdgeTo?.[v] ?? null),
          fresh: () => "",
        },
        {
          key: "dj",
          label: t.djRow,
          value: (v: number) => (state.showDijkstra ? edgeName(state.edgeTo[v]) : "-"),
          fresh: () => "",
        },
      ]
    : [
        {
          key: "dist",
          label: "distTo",
          value: (v: number) => inf(state.dist[v]),
          fresh: (v: number) =>
            wrong(v)
              ? " stage-dfs-tcell--over"
              : v === state.changed
                ? " stage-bfs-tcell--new"
                : "",
        },
        {
          key: "edge",
          label: "edgeTo",
          value: (v: number) => edgeName(state.edgeTo[v]),
          fresh: (v: number) => (v === state.changed ? " stage-bfs-tcell--new" : ""),
        },
      ];
  // 길 줄은 BFS 와 비교에만 (음수 간선 그래프에는 목표 E 가 없다)
  const bfsPath = vs && state.bfsEdgeTo ? pathTo(state.bfsEdgeTo, TARGET) : [];
  const djPath = vs ? pathTo(state.edgeTo, TARGET) : [];
  return (
    <svg
      className="stage-svg stage-svg--tall"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={label}
    >
      {edges.map(([a, b]) => {
        const end = directed ? arrow(a, b) : null;
        const cls = edgeClass(a, b);
        return (
          <g key={`${a}-${b}`}>
            <line
              className={cls}
              x1={NODE_POS[a].x}
              y1={NODE_POS[a].y}
              x2={end ? end.base.x : NODE_POS[b].x}
              y2={end ? end.base.y : NODE_POS[b].y}
            />
            {end ? (
              <polygon
                className={`stage-dj-arrow${inTree(a, b) ? " stage-dj-arrow--tree" : ""}`}
                points={end.points}
              />
            ) : null}
          </g>
        );
      })}
      {/* 무게: 간선 가운데, 바탕색 상자로 선을 가린다 */}
      {edges.map(([a, b, w]) => {
        const x = (NODE_POS[a].x + NODE_POS[b].x) / 2;
        const y = (NODE_POS[a].y + NODE_POS[b].y) / 2;
        return (
          <g key={`w${a}-${b}`}>
            <rect
              className="stage-dj-wbox"
              x={x - W_BOX_W / 2}
              y={y - W_BOX_H / 2}
              width={W_BOX_W}
              height={W_BOX_H}
            />
            <text
              className={`stage-dj-weight${w < 0 ? " stage-dj-weight--neg" : ""}`}
              x={x}
              y={y + 4}
            >
              {w}
            </text>
          </g>
        );
      })}
      {vertices.map((nm, v) => {
        const cls =
          v === state.current
            ? " stage-bfs-node--current"
            : wrong(v)
              ? " stage-bfs-node--again"
              : state.settled[v]
                ? " stage-bfs-node--done"
                : state.dist[v] !== null && !vs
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
            {vs && v === TARGET ? (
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

      {/* 우선순위 큐: 꺼낸 항목이 맨 왼쪽, 그 오른쪽이 큐(왼쪽이 다음에 꺼낼 항목) */}
      {vs ? null : (
        <>
          <text className="stage-bfs-label" x={STRIP_LABEL_X} y={STRIP_Y + 18}>
            {t.pq}
          </text>
          {strip.length === 0 ? (
            <>
              <rect
                className="stage-bfs-qslot"
                x={pqX(0)}
                y={STRIP_Y}
                width={PQ_CELL}
                height={STRIP_H}
              />
              <text className="stage-bfs-end" x={pqX(0) + PQ_CELL / 2} y={STRIP_Y + STRIP_H + 13}>
                {t.empty}
              </text>
            </>
          ) : null}
          {strip.map(({ entry, polled }, i) => {
            const cls = polled
              ? state.event === "stale"
                ? " stage-bfs-qcell--dup"
                : " stage-dj-qcell--polled"
              : sameEntry(state.pushed, entry)
                ? " stage-bfs-qcell--new"
                : "";
            return (
              <g key={`${i}-${entry[0]}-${entry[1]}`}>
                <rect
                  className={`stage-bfs-qcell${cls}`}
                  x={pqX(i)}
                  y={STRIP_Y}
                  width={PQ_CELL}
                  height={STRIP_H}
                />
                <text className="stage-bfs-qlabel" x={pqX(i) + PQ_CELL / 2} y={STRIP_Y + 18}>
                  {entryText(entry)}
                </text>
              </g>
            );
          })}
          {state.polled ? (
            <text className="stage-bfs-end" x={pqX(0) + PQ_CELL / 2} y={STRIP_Y + STRIP_H + 13}>
              {t.polled}
            </text>
          ) : null}
          {state.pq.length > 0 ? (
            <text
              className="stage-bfs-end"
              x={pqX(state.polled ? 1 : 0) + PQ_CELL / 2}
              y={STRIP_Y + STRIP_H + 13}
            >
              {t.front}
            </text>
          ) : null}
        </>
      )}

      {/* 배열 표 */}
      {vertices.map((nm, v) => (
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
            {vertices.map((nm, v) => (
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

      {vs ? (
        <>
          {state.event !== "start" && state.event !== "bfs" ? (
            <text className="stage-bfs-label" x={TABLE_LABEL_X} y={ORDER_Y}>
              {t.pathLine(
                "BFS",
                bfsPath.map(name).join(" "),
                bfsPath.length - 1,
                pathWeight(bfsPath, W_EDGES),
              )}
            </text>
          ) : null}
          {state.path.length && state.showDijkstra ? (
            <text className="stage-bfs-label" x={TABLE_LABEL_X} y={POST_Y}>
              {t.pathLine(
                t.djRow,
                djPath.map(name).join(" "),
                djPath.length - 1,
                pathWeight(djPath, W_EDGES),
              )}
            </text>
          ) : null}
        </>
      ) : (
        <>
          <text className="stage-bfs-label" x={TABLE_LABEL_X} y={ORDER_Y}>
            {`${t.order} ${state.order.map(name).join(" ") || "-"}`}
          </text>
          <text className="stage-bfs-label" x={TABLE_LABEL_X} y={POST_Y}>
            {state.truth
              ? `${t.truth} ${state.truth.map((d, v) => `${name(v)} ${d}`).join(", ")}`
              : t.counts(state.polls, state.stale)}
          </text>
        </>
      )}
    </svg>
  );
}

const edgeName = (e: number | null) => (e === null ? "-" : name(e));

/** 장면 요약 (스크린 리더, e2e): "fix C-B 3 | (3,B) (4,B)", "stale (4,B)", "end 0 3 1 8 11" */
export function stageLabel(s: DjState): string {
  const pq = s.pq.map(entryText).join(" ") || "-";
  const sep = s.scenario === "negative" ? "->" : "-";
  switch (s.event) {
    case "start":
      return `start | ${pq}`;
    case "poll":
      return `poll ${entryText(s.polled!)} | ${pq}`;
    case "stale":
      return `stale ${entryText(s.polled!)} | ${pq}`;
    case "fix":
    case "keep":
    case "skip":
      return `${s.event} ${name(s.relax!.v)}${sep}${name(s.relax!.w)} ${s.relax!.nd} | ${pq}`;
    case "end":
      return `end ${s.dist.map(inf).join(" ")}${s.truth ? ` | true ${s.truth.join(" ")}` : ""}`;
    default:
      return `${s.event} ${s.path.map(name).join(" ")}`.trim();
  }
}

export function DijkstraDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: DjScenario[] = ["basic", "bfsVs", "negative"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => dijkstraFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "다익스트라: 가장 가까운 정점부터 확정한다 (예시 그래프)"
      : "Dijkstra: settle the nearest vertex first (example graph)");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={CODE[scenario]}
      renderStage={(frame) => (
        <DijkstraStage state={frame.state} locale={locale} label={stageLabel(frame.state)} />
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
