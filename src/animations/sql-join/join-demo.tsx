"use client";

// SQL 조인 장면 (DB-001). 코드 패널 옆에 두 표와 결과 표를 그리고, 지금 비교하는 짝을 선으로 잇는다.
// 중첩 루프(INNER, LEFT)는 오른쪽 아래에 비교 칸, 해시 조인은 해시 표를 그린다. 색과 글자는 globals.css 의 stage-join-*.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CODE,
  DEPARTMENTS,
  EMPLOYEES,
  joinFrames,
  type JoinScenario,
  type JoinState,
} from "./frames";
import {
  COUNT_Y,
  D_COLS,
  D_X,
  E_COLS,
  E_W,
  E_X,
  EXPR_Y,
  HASH_COUNT_Y,
  HASH_HEAD_Y,
  HASH_ROW_H,
  HASH_TITLE_Y,
  HEAD_H,
  HEAD_Y,
  PANEL_X,
  R_COLS,
  R_HEAD_Y,
  R_TITLE_Y,
  R_X,
  ROW_H,
  SQL_Y,
  TITLE_Y,
  VERDICT_Y,
  VIEW_H,
  VIEW_W,
  hashTop,
  resultTop,
  rowTop,
} from "./layout";

export const SCENE_TEXT = {
  ko: {
    result: "결과",
    hash: "해시 표 byId",
    key: "키",
    row: "행",
    compares: (n: number) => `비교 ${n} / 12`,
    counts: (puts: number, probes: number) => `넣기 ${puts}   찾기 ${probes}`,
    verdict: { true: "참", false: "거짓", unknown: "알 수 없음" },
  },
  en: {
    result: "result",
    hash: "hash table byId",
    key: "key",
    row: "row",
    compares: (n: number) => `comparisons ${n} / 12`,
    counts: (puts: number, probes: number) => `puts ${puts}   lookups ${probes}`,
    verdict: { true: "true", false: "false", unknown: "unknown" },
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<JoinScenario, string>> = {
  ko: { inner: "INNER JOIN", left: "LEFT JOIN", hash: "해시 조인" },
  en: { inner: "INNER JOIN", left: "LEFT JOIN", hash: "Hash join" },
};

export const SQL_LINE: Record<JoinScenario, string> = {
  inner: "e JOIN d ON e.dept_id = d.id",
  left: "e LEFT JOIN d ON e.dept_id = d.id",
  hash: "e JOIN d ON e.dept_id = d.id",
};

const show = (v: number | string | null) => (v === null ? "NULL" : String(v));

/** 표 한 칸: 칸 사각형 바로 뒤에 글자 (e2e 상자 검사가 앞 형제 사각형을 본다). GROUP BY 장면도 쓴다 */
export function Cell({
  x,
  y,
  w,
  h,
  value,
  cls = "",
  valueCls = "",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  value: number | string | null;
  cls?: string;
  /** 글자 class 덧붙임 (예: 걸러진 행은 흐리게) */
  valueCls?: string;
}) {
  return (
    <>
      <rect className={`stage-join-cell${cls}`} x={x} y={y} width={w} height={h} />
      <text
        className={`stage-join-value${value === null ? " stage-join-value--null" : valueCls}`}
        x={x + w / 2}
        y={y + h / 2 + 4}
      >
        {show(value)}
      </text>
    </>
  );
}

export function Head({
  x,
  y,
  cols,
  labels,
}: {
  x: number;
  y: number;
  cols: readonly number[];
  labels: string[];
}) {
  // 열마다 왼쪽 x: 앞 열 폭의 합
  const lefts = cols.map((_, k) => x + cols.slice(0, k).reduce((a, b) => a + b, 0));
  return (
    <>
      {cols.map((w, k) => (
        <g key={k}>
          <rect className="stage-join-head" x={lefts[k]} y={y} width={w} height={HEAD_H} />
          <text className="stage-join-head-label" x={lefts[k] + w / 2} y={y + 14}>
            {labels[k]}
          </text>
        </g>
      ))}
    </>
  );
}

function JoinStage({ state, locale, label }: { state: JoinState; locale: Locale; label: string }) {
  const t = SCENE_TEXT[locale];
  const hash = state.scenario === "hash";
  const linkY = (top: number, h: number) => top + h / 2;
  // 지금 잇는 선: 직원 dept_id 칸 오른쪽 -> 부서 id 칸 왼쪽 (중첩 루프) 또는 해시 표 칸 왼쪽 (찾아보기)
  let link: { y1: number; y2: number; cls: string } | null = null;
  if (state.outer !== null && state.verdict) {
    if (!hash && state.inner !== null)
      link = {
        y1: linkY(rowTop(state.outer), ROW_H),
        y2: linkY(rowTop(state.inner), ROW_H),
        cls: state.verdict,
      };
    if (hash && state.bucket !== null)
      link = {
        y1: linkY(rowTop(state.outer), ROW_H),
        y2: linkY(hashTop(state.bucket), HASH_ROW_H),
        cls: state.verdict,
      };
  }
  const lastResult = state.result.length - 1;
  return (
    <svg
      className="stage-svg stage-svg--tall"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={label}
    >
      <text className="stage-join-sql" x={E_X} y={SQL_Y}>
        {SQL_LINE[state.scenario]}
      </text>

      <text className="stage-join-title" x={E_X} y={TITLE_Y}>
        employees e
      </text>
      <Head x={E_X} y={HEAD_Y} cols={E_COLS} labels={["name", "dept_id"]} />
      {EMPLOYEES.map((e, i) => {
        const cls = state.outer === i ? " stage-join-cell--outer" : "";
        return (
          <g key={e.id}>
            <Cell x={E_X} y={rowTop(i)} w={E_COLS[0]} h={ROW_H} value={e.name} cls={cls} />
            <Cell
              x={E_X + E_COLS[0]}
              y={rowTop(i)}
              w={E_COLS[1]}
              h={ROW_H}
              value={e.deptId}
              cls={cls}
            />
          </g>
        );
      })}

      <text className="stage-join-title" x={D_X} y={TITLE_Y}>
        departments d
      </text>
      <Head x={D_X} y={HEAD_Y} cols={D_COLS} labels={["id", "name"]} />
      {DEPARTMENTS.map((d, j) => {
        const cls = state.inner === j ? " stage-join-cell--inner" : "";
        return (
          <g key={d.id}>
            <Cell x={D_X} y={rowTop(j)} w={D_COLS[0]} h={ROW_H} value={d.id} cls={cls} />
            <Cell
              x={D_X + D_COLS[0]}
              y={rowTop(j)}
              w={D_COLS[1]}
              h={ROW_H}
              value={d.name}
              cls={cls}
            />
          </g>
        );
      })}

      {link ? (
        <line
          className={`stage-join-link stage-join-link--${link.cls}`}
          x1={E_X + E_W}
          y1={link.y1}
          x2={D_X}
          y2={link.y2}
        />
      ) : null}

      {hash ? (
        <>
          <text className="stage-join-title" x={D_X} y={HASH_TITLE_Y}>
            {t.hash}
          </text>
          <Head x={D_X} y={HASH_HEAD_Y} cols={D_COLS} labels={[t.key, t.row]} />
          {state.hashed.map((j, k) => {
            const d = DEPARTMENTS[j];
            const cls =
              state.event === "put" && state.bucket === k
                ? " stage-join-cell--new"
                : state.bucket === k
                  ? " stage-join-cell--inner"
                  : "";
            return (
              <g key={d.id}>
                <Cell x={D_X} y={hashTop(k)} w={D_COLS[0]} h={HASH_ROW_H} value={d.id} cls={cls} />
                <Cell
                  x={D_X + D_COLS[0]}
                  y={hashTop(k)}
                  w={D_COLS[1]}
                  h={HASH_ROW_H}
                  value={d.name}
                  cls={cls}
                />
              </g>
            );
          })}
          <text className="stage-join-count" x={PANEL_X} y={HASH_COUNT_Y}>
            {t.counts(state.puts, state.probes)}
          </text>
        </>
      ) : (
        <>
          <text className="stage-join-count" x={PANEL_X} y={COUNT_Y}>
            {t.compares(state.compares)}
          </text>
          {state.event === "compare" && state.outer !== null && state.inner !== null ? (
            <>
              <text className="stage-join-expr" x={PANEL_X} y={EXPR_Y}>
                {`${show(EMPLOYEES[state.outer].deptId)} = ${DEPARTMENTS[state.inner].id}`}
              </text>
              <text
                className={`stage-join-verdict stage-join-verdict--${state.verdict}`}
                x={PANEL_X}
                y={VERDICT_Y}
              >
                {t.verdict[state.verdict!]}
              </text>
            </>
          ) : null}
        </>
      )}

      <text className="stage-join-title" x={R_X} y={R_TITLE_Y}>
        {t.result}
      </text>
      <Head x={R_X} y={R_HEAD_Y} cols={R_COLS} labels={["e.name", "d.name"]} />
      {state.result.map((r, i) => {
        const cls = state.added && i === lastResult ? " stage-join-cell--new" : "";
        return (
          <g key={i}>
            <Cell x={R_X} y={resultTop(i)} w={R_COLS[0]} h={ROW_H} value={r.e} cls={cls} />
            <Cell
              x={R_X + R_COLS[0]}
              y={resultTop(i)}
              w={R_COLS[1]}
              h={ROW_H}
              value={r.d}
              cls={cls}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e): "Kim Dev true", "put 10", "get 10 Dev", "skip Choi", "result Kim Dev, ..." */
export function stageLabel(s: JoinState): string {
  const e = s.outer !== null ? EMPLOYEES[s.outer] : null;
  switch (s.event) {
    case "start":
      return "start";
    case "compare":
      return `${e!.name} ${DEPARTMENTS[s.inner!].name} ${s.verdict}`;
    case "fill":
      return `${e!.name} NULL fill`;
    case "put":
      return `put ${DEPARTMENTS[s.inner!].id}`;
    case "probe":
      return s.bucket === null
        ? `get ${e!.deptId} miss`
        : `get ${e!.deptId} ${DEPARTMENTS[s.hashed[s.bucket]].name}`;
    case "skip":
      return `skip ${e!.name}`;
    case "done":
      return `result ${s.result.map((r) => `${r.e} ${show(r.d)}`).join(", ")}`;
  }
}

export function JoinDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: JoinScenario[] = ["inner", "left", "hash"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => joinFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "조인: 직원과 부서의 행을 짝짓기 (예시 테이블)"
      : "A join pairs employee and department rows (example tables)");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={CODE[scenario]}
      renderStage={(frame) => (
        <JoinStage state={frame.state} locale={locale} label={stageLabel(frame.state)} />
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
