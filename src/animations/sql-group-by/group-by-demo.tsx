"use client";

// GROUP BY 장면 (DB-002). 코드 패널(엔진이 하는 일을 자바로) 옆에 직원 표, 무리 표(해시 표 또는 누적값),
// 결과 표, 판정 칸. 표 칸과 머리글은 조인 장면 부품(Cell, Head)과 stage-join-* 를 그대로 쓴다.
import { useMemo, useState } from "react";
import { Cell, Head } from "@/animations/sql-join/join-demo";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CODE,
  EMPLOYEES,
  groupFrames,
  show,
  type Group,
  type GroupScenario,
  type GroupState,
  type Verdict,
} from "./frames";
import {
  E_COLS,
  E_X,
  EXPR_Y,
  G_COLS,
  G_X,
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
  resultTop,
  rowTop,
} from "./layout";

export const SCENE_TEXT = {
  ko: {
    groups: "무리 (해시 표)",
    acc: "누적값 acc",
    result: "결과",
    verdict: {
      miss: "없음: 새 무리",
      hit: "있음: 더함",
      true: "참",
      false: "거짓",
      first: "비었음: 새 무리",
      change: "키가 바뀜: 내보냄",
      same: "같은 키: 더함",
    } satisfies Record<Verdict, string>,
  },
  en: {
    groups: "groups (hash table)",
    acc: "accumulator acc",
    result: "result",
    verdict: {
      miss: "miss: new group",
      hit: "hit: add",
      true: "true",
      false: "false",
      first: "empty: new group",
      change: "new key: emit",
      same: "same key: add",
    } satisfies Record<Verdict, string>,
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<GroupScenario, string>> = {
  ko: { hash: "해시로 묶기", having: "WHERE 와 HAVING", sort: "정렬해서 묶기" },
  en: { hash: "Hash grouping", having: "WHERE and HAVING", sort: "Sort, then group" },
};

export const SQL_LINE: Record<GroupScenario, string> = {
  hash: "SELECT dept_id, count(*), sum(salary) ...",
  having: "WHERE salary >= 250 ... HAVING count(*) >= 2",
  sort: "GROUP BY dept_id (sort first)",
};

/** 판정 칸 글자 색: 새로 만듦, 참은 초록, 더함과 같은 키는 강조 테두리 색, 거짓은 흐리게, 키 바뀜은 주황 */
const VERDICT_CLASS: Record<Verdict, string> = {
  miss: "stage-join-verdict--true",
  first: "stage-join-verdict--true",
  true: "stage-join-verdict--true",
  hit: "stage-gb-verdict--add",
  same: "stage-gb-verdict--add",
  false: "stage-join-verdict--false",
  change: "stage-join-verdict--unknown",
};

function GroupRows({
  groups,
  state,
  top,
}: {
  groups: Group[];
  state: GroupState;
  top: (k: number) => number;
}) {
  return (
    <>
      {groups.map((g, k) => {
        const touched = state.touched === k;
        const cls =
          g.status === "dropped"
            ? " stage-gb-cell--dropped"
            : touched && (state.event === "new" || state.event === "keep" || state.event === "emit")
              ? " stage-join-cell--new"
              : touched
                ? " stage-join-cell--inner"
                : "";
        const values: (number | null)[] = [g.key, g.count, g.sum];
        let x = G_X;
        return (
          <g key={`${show(g.key)}-${k}`}>
            {G_COLS.map((w, c) => {
              const cell = (
                <Cell
                  key={c}
                  x={x}
                  y={top(k)}
                  w={w}
                  h={ROW_H}
                  value={values[c]}
                  cls={cls}
                  valueCls={g.status === "dropped" ? " stage-join-value--null" : ""}
                />
              );
              x += w;
              return cell;
            })}
          </g>
        );
      })}
    </>
  );
}

function GroupStage({
  state,
  locale,
  label,
}: {
  state: GroupState;
  locale: Locale;
  label: string;
}) {
  const t = SCENE_TEXT[locale];
  const lastResult = state.result.length - 1;
  const eLefts = E_COLS.map((_, c) => E_X + E_COLS.slice(0, c).reduce((a, b) => a + b, 0));
  const rLefts = R_COLS.map((_, c) => R_X + R_COLS.slice(0, c).reduce((a, b) => a + b, 0));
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
        employees
      </text>
      <Head x={E_X} y={HEAD_Y} cols={E_COLS} labels={["name", "dept_id", "salary"]} />
      {state.order.map((i, row) => {
        const e = EMPLOYEES[i];
        const dropped = state.dropped.includes(i);
        const cls =
          state.current === i
            ? " stage-join-cell--outer"
            : dropped
              ? " stage-gb-cell--dropped"
              : "";
        const valueCls = dropped && state.current !== i ? " stage-join-value--null" : "";
        const values: (number | string | null)[] = [e.name, e.deptId, e.salary];
        return (
          <g key={e.name}>
            {E_COLS.map((w, c) => (
              <Cell
                key={c}
                x={eLefts[c]}
                y={rowTop(row)}
                w={w}
                h={ROW_H}
                value={values[c]}
                cls={cls}
                valueCls={valueCls}
              />
            ))}
          </g>
        );
      })}

      <text className="stage-join-title" x={G_X} y={TITLE_Y}>
        {state.scenario === "sort" ? t.acc : t.groups}
      </text>
      <Head x={G_X} y={HEAD_Y} cols={G_COLS} labels={["key", "count", "sum"]} />
      <GroupRows groups={state.groups} state={state} top={rowTop} />

      {state.expr ? (
        <>
          <text className="stage-join-expr" x={PANEL_X} y={EXPR_Y}>
            {state.expr}
          </text>
          {state.verdict ? (
            <text
              className={`stage-join-verdict ${VERDICT_CLASS[state.verdict]}`}
              x={PANEL_X}
              y={VERDICT_Y}
            >
              {t.verdict[state.verdict]}
            </text>
          ) : null}
        </>
      ) : null}

      <text className="stage-join-title" x={R_X} y={R_TITLE_Y}>
        {t.result}
      </text>
      <Head x={R_X} y={R_HEAD_Y} cols={R_COLS} labels={["dept_id", "count(*)", "sum"]} />
      {state.result.map((g, k) => {
        const cls = state.added && k === lastResult ? " stage-join-cell--new" : "";
        const values: (number | null)[] = [g.key, g.count, g.sum];
        return (
          <g key={k}>
            {R_COLS.map((w, c) => (
              <Cell
                key={c}
                x={rLefts[c]}
                y={resultTop(k)}
                w={w}
                h={ROW_H}
                value={values[c]}
                cls={cls}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

const groupText = (g: Group) => `${show(g.key)}:${g.count}/${g.sum}`;

/** 장면 요약 (스크린 리더, e2e): "add Park | 10:2/700 20:1/200", 끝은 "end | 10:2/700" 처럼 결과 */
export function stageLabel(s: GroupState): string {
  const who = s.current !== null ? ` ${EMPLOYEES[s.current].name}` : "";
  if (s.event === "done") return `end | ${s.result.map(groupText).join(" ")}`;
  const groups = s.groups
    .filter((g) => g.status !== "dropped")
    .map(groupText)
    .join(" ");
  const result = s.result.length ? ` | result ${s.result.map(groupText).join(" ")}` : "";
  return `${s.event}${who} | ${groups || "-"}${result}`;
}

export function GroupByDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: GroupScenario[] = ["hash", "having", "sort"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => groupFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "GROUP BY: 직원 행을 부서 무리로 묶기 (예시 테이블)"
      : "GROUP BY gathers employee rows into department groups (example tables)");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={CODE[scenario]}
      renderStage={(frame) => (
        <GroupStage state={frame.state} locale={locale} label={stageLabel(frame.state)} />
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
