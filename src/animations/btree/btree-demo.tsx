"use client";

// B+트리 인덱스 장면 (DB-003). 노드는 키 칸 3개짜리 상자(페이지 하나), 안쪽 노드의 자식 포인터는 키 사이 경계에서
// 아래 노드로, 리프끼리는 왼쪽에서 오른쪽으로 리프 연결 화살표. 지금 읽은 노드는 파랑, 비교하는 키는 주황 테두리,
// 결과 키는 초록, 넘친 노드는 빨간 테두리, 방금 생긴 노드는 밝은 점선 테두리. 색과 글자는 globals.css 의 stage-bt-*.
import { useMemo, useState, type ReactElement } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  btreeFrames,
  CODE,
  height,
  INSERT_KEYS,
  leavesInOrder,
  RANGE_HI,
  RANGE_LO,
  SEARCH_KEY,
  treeText,
  type BtScenario,
  type BtState,
} from "./frames";
import {
  INFO_Y,
  K_H,
  K_W,
  LABEL_X,
  layoutTree,
  leafYFor,
  LEVEL_GAP,
  QUERY_Y,
  RESULT_Y,
  VIEW_H,
  VIEW_W,
} from "./layout";

export const SCENE_TEXT = {
  ko: {
    reads: "읽은 노드",
    height: "높이",
    seen: "본 키",
    leaves: "리프",
    result: "결과",
    inserting: "넣을 키",
  },
  en: {
    reads: "nodes read",
    height: "height",
    seen: "keys seen",
    leaves: "leaves",
    result: "result",
    inserting: "keys to insert",
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<BtScenario, string>> = {
  ko: { search: "찾기", range: "범위 읽기", insert: "넣기와 쪼개기" },
  en: { search: "Search", range: "Range scan", insert: "Insert and split" },
};

export const QUERY: Record<BtScenario, string> = {
  search: `SELECT ... WHERE key = ${SEARCH_KEY}`,
  range: `SELECT ... WHERE key BETWEEN ${RANGE_LO} AND ${RANGE_HI}`,
  insert: `INSERT ... VALUES (${INSERT_KEYS[0]}), (${INSERT_KEYS[1]})`,
};

/** 아래 두 줄 글자 */
export function infoLines(s: BtState, locale: Locale): [string, string] {
  const t = SCENE_TEXT[locale];
  const h = height(s.tree);
  if (s.scenario === "insert")
    return [
      `${t.height} ${h}, ${t.leaves} ${leavesInOrder(s.tree).length}`,
      `${t.inserting} ${INSERT_KEYS.join(", ")}`,
    ];
  const first = `${t.reads} ${s.reads}, ${t.height} ${h}${s.scenario === "range" ? `, ${t.seen} ${s.seen}` : ""}`;
  return [first, `${t.result} ${s.result.join(" ") || "-"}`];
}

/** 화살촉: (x, y) 에 꼭짓점, 오른쪽을 본다 */
const headRight = (x: number, y: number) => `${x},${y} ${x - 5},${y - 3.5} ${x - 5},${y + 3.5}`;

function BtreeStage({
  state,
  locale,
  label,
  leafY,
}: {
  state: BtState;
  locale: Locale;
  label: string;
  leafY: number;
}) {
  const t = state.tree;
  const pos = layoutTree(t, leafY);
  const leaves = leavesInOrder(t);
  const onPath = (a: number, b: number) => {
    const i = state.path.indexOf(a);
    return i >= 0 && state.path[i + 1] === b;
  };
  const [info, result] = infoLines(state, locale);
  const drawn = [...pos.keys()];
  return (
    <svg
      className="stage-svg stage-svg--tall"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={label}
    >
      <text className="stage-bt-query" x={LABEL_X} y={QUERY_Y}>
        {QUERY[state.scenario]}
      </text>

      {/* 자식 포인터: 키 사이 경계에서 자식 위 가운데로 */}
      {drawn.flatMap((id) => {
        const n = t.nodes[id];
        const b = pos.get(id)!;
        return n.children.map((c, i) => {
          const cb = pos.get(c)!;
          return (
            <line
              key={`e${id}-${c}`}
              className={`stage-bt-edge${onPath(id, c) ? " stage-bt-edge--path" : ""}`}
              x1={b.x + Math.min(i, n.keys.length) * K_W}
              y1={b.y + K_H}
              x2={cb.x + cb.w / 2}
              y2={cb.y}
            />
          );
        });
      })}

      {/* 리프 연결 */}
      {leaves.slice(0, -1).map((id, i) => {
        const a = pos.get(id)!;
        const b = pos.get(leaves[i + 1])!;
        const y = a.y + K_H / 2;
        const cls = onPath(id, leaves[i + 1]) ? " stage-bt-link--path" : "";
        return (
          <g key={`l${id}`}>
            <line className={`stage-bt-link${cls}`} x1={a.x + a.w + 2} y1={y} x2={b.x - 4} y2={y} />
            <polygon className={`stage-bt-link-head${cls}`} points={headRight(b.x - 1, y)} />
          </g>
        );
      })}

      {/* 노드: 키 칸 */}
      {drawn.map((id) => {
        const n = t.nodes[id];
        const b = pos.get(id)!;
        return (
          <g key={`n${id}`}>
            {Array.from({ length: b.slots }, (_, j) => {
              const key = n.keys[j];
              const x = b.x + j * K_W;
              if (key === undefined)
                return (
                  <rect
                    key={j}
                    className="stage-bt-cell stage-bt-cell--empty"
                    x={x}
                    y={b.y}
                    width={K_W}
                    height={K_H}
                  />
                );
              // 결과 키는 리프에서만 초록(안쪽 노드의 같은 값은 길잡이일 뿐), 그 밖에는 지금 읽은 노드가 파랑
              const cls =
                n.leaf && state.result.includes(key)
                  ? " stage-bt-cell--hit"
                  : id === state.current
                    ? " stage-bt-cell--current"
                    : "";
              return (
                <g key={j}>
                  <rect className={`stage-bt-cell${cls}`} x={x} y={b.y} width={K_W} height={K_H} />
                  <text className="stage-bt-key" x={x + K_W / 2} y={b.y + 16.5}>
                    {key}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      {/* 표시: 비교하는 키, 방금 넣은 키, 올라가는 키, 넘친 노드, 새 노드 (칸 테두리를 이웃 칸이 가리지 않게 맨 뒤에) */}
      {drawn.flatMap((id) => {
        const n = t.nodes[id];
        const b = pos.get(id)!;
        const marks: ReactElement[] = [];
        n.keys.forEach((key, j) => {
          const cmp = state.cmp && state.cmp[0] === id && state.cmp[1] === j;
          const up = state.up?.node === id && state.up.key === key;
          const fresh = state.newKey === key;
          if (cmp || up || fresh)
            marks.push(
              <rect
                key={`m${id}-${j}`}
                className={`stage-bt-mark${fresh ? " stage-bt-mark--new" : " stage-bt-mark--cmp"}`}
                x={b.x + j * K_W}
                y={b.y}
                width={K_W}
                height={K_H}
              />,
            );
        });
        if (state.overflow === id)
          marks.push(
            <rect
              key={`o${id}`}
              className="stage-bt-node--over"
              x={b.x - 3}
              y={b.y - 3}
              width={b.w + 6}
              height={K_H + 6}
            />,
          );
        if (state.fresh.includes(id))
          marks.push(
            <rect
              key={`f${id}`}
              className="stage-bt-node--fresh"
              x={b.x - 3}
              y={b.y - 3}
              width={b.w + 6}
              height={K_H + 6}
            />,
          );
        return marks;
      })}

      {/* 옮기는 중인 키(안쪽 노드 쪼개기): 두 반쪽 사이, 반 단 위에 떠 있는 칸 하나 */}
      {state.up && state.up.node === null && state.current !== null && state.fresh.length > 0
        ? (() => {
            const l = pos.get(state.current)!;
            const r = pos.get(state.fresh[0])!;
            const x = (l.x + l.w + r.x) / 2 - K_W / 2;
            const y = l.y - LEVEL_GAP / 2 - K_H / 2;
            return (
              <g>
                <rect
                  className="stage-bt-cell stage-bt-cell--current"
                  x={x}
                  y={y}
                  width={K_W}
                  height={K_H}
                />
                <text className="stage-bt-key" x={x + K_W / 2} y={y + 16.5}>
                  {state.up.key}
                </text>
                <rect
                  className="stage-bt-mark stage-bt-mark--cmp"
                  x={x}
                  y={y}
                  width={K_W}
                  height={K_H}
                />
              </g>
            );
          })()
        : null}

      <text className="stage-bfs-label" x={LABEL_X} y={INFO_Y}>
        {info}
      </text>
      <text className="stage-bfs-label" x={LABEL_X} y={RESULT_Y}>
        {result}
      </text>
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e): "compare 21 | reads 1 | -", "emit 18 | reads 2 | 18", "split | [12 21 30] / [3 7] ..." */
export function stageLabel(s: BtState): string {
  if (s.scenario === "insert") return `${s.event} | ${treeText(s.tree)}`;
  let detail = "";
  if (s.cmp) detail = ` ${s.tree.nodes[s.cmp[0]].keys[s.cmp[1]]}`;
  else if (s.current !== null && (s.event === "read" || s.event === "next"))
    detail = ` [${s.tree.nodes[s.current].keys.join(" ")}]`;
  return `${s.event}${detail} | reads ${s.reads} | ${s.result.join(" ") || "-"}`;
}

export function BtreeDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: BtScenario[] = ["search", "range", "insert"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => btreeFrames(scenario, locale), [scenario, locale]);
  const leafY = useMemo(
    () => leafYFor(Math.max(...frames.map((f) => height(f.state.tree)))),
    [frames],
  );
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "B+트리 인덱스: 찾기, 범위 읽기, 넣기와 쪼개기 (예시 트리)"
      : "B+tree index: search, range scan, insert and split (example tree)");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={CODE[scenario]}
      renderStage={(frame) => (
        <BtreeStage
          state={frame.state}
          locale={locale}
          label={stageLabel(frame.state)}
          leafY={leafY}
        />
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
