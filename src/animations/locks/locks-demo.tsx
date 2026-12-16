"use client";

// 잠금과 교착 상태 장면 (DB-006). 맨 위 시각 칩과 deadlock_timeout, 트랜잭션 칸 둘(상태 칩, 마지막 답, 줄인 SQL
// 네 줄: 다음 줄은 삼각 표시, 이번 단계에 보낸 줄은 테두리, 기다리는 행과 기다린 시간), 행 카드 둘(확정 잔액,
// 확정 전 값과 주인, 잠금을 쥔 트랜잭션과 세기, 기다리는 줄), 대기 그래프(기다리는 쪽에서 쥔 쪽으로, 고리는 danger,
// 검사한 쪽 옆에 결과), PostgreSQL 오류 상자(40P01 단계만). 넓은 배치와 좁은 배치(400)를 함께 그리고 재생기 폭으로
// 하나만 보인다(layout.ts, ADR-0008).
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CODE_SHORT,
  SCENARIOS,
  SCENARIO_LABELS,
  locksFrames,
  stateLine,
  type LocksState,
  type RowView,
  type TxName,
  type TxStatus,
  type TxView,
} from "./frames";
import {
  CODE_ROW,
  ERR_LINE,
  NARROW,
  NODE_R,
  ROW_LINE,
  TX_H,
  TX_HEAD,
  WIDE,
  errCols,
  errorRows,
  textW,
  type Box,
  type LocksLayout,
} from "./layout";

export const LOCKS_SCENE_TEXT = {
  ko: {
    heading: "행 잠금과 교착 상태: 두 트랜잭션과 accounts 의 두 행 (예시 시각)",
    timeout: "deadlock_timeout = 1 s",
    status: {
      idle: "시작 전",
      active: "진행 중",
      waiting: "기다림",
      committed: "확정",
      aborted: "중단",
    } as Record<TxStatus, string>,
    reply: "답",
    waiting: (row: number, sec: string) => `id ${row} 기다림 ${sec} s`,
    balance: (id: number) => `id ${id} 잔액`,
    draft: (d: RowView["draft"]) => `확정 전 ${d ? `${d.balance} (${d.tx})` : "-"}`,
    lock: (r: RowView) => `잠금 ${r.holder ? `${r.holder} ${r.mode}` : "-"}`,
    queue: (q: readonly TxName[]) => `기다리는 줄 ${q.length ? q.join(", ") : "-"}`,
    graph: "대기 그래프",
    cycle: "고리",
    check: "검사",
    found: (f: boolean) => (f ? "고리 찾음" : "고리 없음"),
    noError: "오류 없음",
  },
  en: {
    heading: "Row locks and deadlock: two transactions and two rows of accounts (example times)",
    timeout: "deadlock_timeout = 1 s",
    status: {
      idle: "idle",
      active: "active",
      waiting: "waiting",
      committed: "committed",
      aborted: "aborted",
    } as Record<TxStatus, string>,
    reply: "reply",
    waiting: (row: number, sec: string) => `waits for id ${row}, ${sec} s`,
    balance: (id: number) => `id ${id} balance`,
    draft: (d: RowView["draft"]) => `uncommitted ${d ? `${d.balance} (${d.tx})` : "-"}`,
    lock: (r: RowView) => `lock ${r.holder ? `${r.holder} ${r.mode}` : "-"}`,
    queue: (q: readonly TxName[]) => `queue ${q.length ? q.join(", ") : "-"}`,
    graph: "wait-for graph",
    cycle: "cycle",
    check: "check",
    found: (f: boolean) => (f ? "cycle found" : "no cycle"),
    noError: "No error",
  },
} as const;

const sec = (x: number) => x.toFixed(1);

/** 칩 폭 (stage-iso-chip-label 12px) */
export const statusChipW = (label: string) => Math.ceil(textW(label, 12)) + 16;

/** 색 면 위 흰 글자 칩. 장면 바탕(어두운 면)에 danger, success, warning 글자를 바로 쓰면 대비가 3:1 에 못 미친다 */
function Chip({
  x,
  y,
  label,
  kind,
}: {
  x: number;
  y: number;
  label: string;
  kind: "waiting" | "aborted" | "committed";
}) {
  const w = statusChipW(label);
  return (
    <g>
      <rect
        className={`stage-iso-chip stage-iso-chip--${kind}`}
        x={x}
        y={y}
        width={w}
        height={18}
      />
      <text className="stage-iso-chip-label" x={x + w / 2} y={y + 13}>
        {label}
      </text>
    </g>
  );
}

function TxCard({
  l,
  b,
  t,
  s,
  locale,
}: {
  l: LocksLayout;
  b: Box;
  t: TxView;
  s: LocksState;
  locale: Locale;
}) {
  const text = LOCKS_SCENE_TEXT[locale];
  const code = CODE_SHORT[s.scenario][t.name];
  const label = text.status[t.status];
  const chipW = statusChipW(label);
  const changed = (k: string) => s.changed.includes(`${t.name}.${k}`);
  const ranKind =
    t.status === "waiting"
      ? " stage-locks-ran--wait"
      : t.status === "aborted"
        ? " stage-locks-ran--error"
        : "";
  const codeTop = b.y + TX_HEAD + 22;
  return (
    <g>
      <rect className="stage-locks-box" x={b.x} y={b.y} width={b.w} height={b.h} />
      <text className="stage-locks-name" x={b.x + 10} y={b.y + 17}>
        {t.name}
      </text>
      <rect
        className={`stage-iso-chip${t.status === "idle" ? "" : ` stage-iso-chip--${t.status}`}${changed("status") ? " stage-locks-chip--changed" : ""}`}
        x={b.x + b.w - chipW - 8}
        y={b.y + 4}
        width={chipW}
        height={18}
      />
      <text className="stage-iso-chip-label" x={b.x + b.w - chipW / 2 - 8} y={b.y + 17}>
        {label}
      </text>
      <text className="stage-locks-dim" x={b.x + 10} y={b.y + TX_HEAD + 16}>
        {text.reply}
      </text>
      <text
        className={`stage-locks-val${changed("result") ? " stage-locks-val--changed" : ""}`}
        x={b.x + 10 + textW(text.reply, 11) + 8}
        y={b.y + TX_HEAD + 16}
      >
        {t.result ?? "-"}
      </text>
      {code.map((line, k) => {
        const y0 = codeTop + k * CODE_ROW;
        const lineNo = k + 1;
        return (
          <g key={k}>
            {t.ran === lineNo ? (
              <rect
                className={`stage-locks-ran${ranKind}`}
                x={b.x + 4}
                y={y0 + 1}
                width={b.w - 8}
                height={CODE_ROW - 2}
              />
            ) : null}
            {t.next === lineNo ? (
              <polygon
                className="stage-locks-next"
                points={`${b.x + 9},${y0 + 6} ${b.x + 15},${y0 + 11} ${b.x + 9},${y0 + 16}`}
              />
            ) : null}
            <text
              className={`stage-locks-code${l.codePx < 12 ? " stage-locks-code--sm" : ""}`}
              x={b.x + 20}
              y={y0 + 15}
            >
              {line}
            </text>
          </g>
        );
      })}
      {t.waitRow !== null && t.waitSince !== null ? (
        <Chip
          x={b.x + 10}
          y={b.y + TX_H - 24}
          label={text.waiting(t.waitRow, sec(s.time - t.waitSince))}
          kind="waiting"
        />
      ) : null}
    </g>
  );
}

function RowCard({ b, r, s, locale }: { b: Box; r: RowView; s: LocksState; locale: Locale }) {
  const text = LOCKS_SCENE_TEXT[locale];
  const changed = (k: string) => s.changed.includes(`row${r.id}.${k}`);
  const line = (k: number) => b.y + 18 + k * ROW_LINE;
  const cls = (k: string, on: boolean) =>
    `stage-locks-line${on ? "" : " stage-locks-line--empty"}${changed(k) ? " stage-locks-line--changed" : ""}`;
  return (
    <g>
      <rect className="stage-locks-box" x={b.x} y={b.y} width={b.w} height={b.h} />
      <text className="stage-locks-row-title" x={b.x + 10} y={line(0)}>
        {text.balance(r.id)}
      </text>
      <text
        className={`stage-locks-balance${changed("balance") ? " stage-locks-val--changed" : ""}`}
        x={b.x + b.w - 10}
        y={line(0)}
      >
        {r.balance}
      </text>
      <text className={cls("draft", r.draft !== null)} x={b.x + 10} y={line(1)}>
        {text.draft(r.draft)}
      </text>
      <text className={cls("holder", r.holder !== null)} x={b.x + 10} y={line(2)}>
        {text.lock(r)}
      </text>
      <text className={cls("queue", r.queue.length > 0)} x={b.x + 10} y={line(3)}>
        {text.queue(r.queue)}
      </text>
    </g>
  );
}

/** 두 원 사이 호: 위쪽은 T1 -> T2, 아래쪽은 T2 -> T1. 끝점, 조절점, 화살촉 꼭짓점 */
export function arc(l: LocksLayout, from: TxName) {
  const [x1, x2] = l.nodeX;
  const cy = l.graph.y + l.graph.h / 2 + 4;
  const d = NODE_R * 0.7;
  const mid = (x1 + x2) / 2;
  const up = from === "T1";
  const sy = up ? cy - d : cy + d;
  const start = { x: up ? x1 + d : x2 - d, y: sy };
  const end = { x: up ? x2 - d : x1 + d, y: sy };
  const ctrl = { x: mid, y: up ? cy - 46 : cy + 46 };
  const dx = end.x - ctrl.x;
  const dy = end.y - ctrl.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const head = [
    `${end.x},${end.y}`,
    `${end.x - ux * 9 - uy * 5},${end.y - uy * 9 + ux * 5}`,
    `${end.x - ux * 9 + uy * 5},${end.y - uy * 9 - ux * 5}`,
  ].join(" ");
  // 화살촉 길이만큼 선을 짧게 끝내 촉 끝이 원 테두리에 닿게 한다
  const tail = { x: end.x - ux * 8, y: end.y - uy * 8 };
  return { path: `M ${start.x} ${start.y} Q ${ctrl.x} ${ctrl.y} ${tail.x} ${tail.y}`, head, cy };
}

function Graph({ l, s, locale }: { l: LocksLayout; s: LocksState; locale: Locale }) {
  const text = LOCKS_SCENE_TEXT[locale];
  const g = l.graph;
  const cy = g.y + g.h / 2 + 4;
  const [x1, x2] = l.nodeX;
  const cyc = s.cycle ? " stage-locks-edge--cycle" : "";
  return (
    <g>
      <text className="stage-locks-dim" x={g.x} y={g.y + 12}>
        {text.graph}
      </text>
      {s.edges.map((e) => {
        const a = arc(l, e.from);
        return (
          <motion.g
            key={`${e.from}${e.to}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
          >
            <path className={`stage-locks-edge${cyc}`} d={a.path} />
            <polygon className={`stage-locks-head${cyc}`} points={a.head} />
          </motion.g>
        );
      })}
      {(["T1", "T2"] as const).map((name, i) => (
        <g key={name}>
          <circle
            className={`stage-locks-node${s.cycle ? " stage-locks-node--cycle" : ""}`}
            cx={l.nodeX[i]}
            cy={cy}
            r={NODE_R}
          />
          <text className="stage-locks-node-label" x={l.nodeX[i]} y={cy + 4}>
            {name}
          </text>
        </g>
      ))}
      {s.cycle ? (
        <Chip
          x={(x1 + x2) / 2 - statusChipW(text.cycle) / 2}
          y={cy - 9}
          label={text.cycle}
          kind="aborted"
        />
      ) : null}
      {s.check
        ? (() => {
            const left = s.check.tx === "T1";
            const label = text.found(s.check.found);
            const w = statusChipW(label);
            const x = left ? x1 - NODE_R - 10 - w : x2 + NODE_R + 10;
            return (
              <g>
                <text
                  className={`stage-locks-dim${left ? " stage-locks-check--end" : ""}`}
                  x={left ? x + w : x}
                  y={cy - 6}
                >
                  {text.check}
                </text>
                <Chip x={x} y={cy} label={label} kind={s.check.found ? "aborted" : "committed"} />
              </g>
            );
          })()
        : null}
    </g>
  );
}

function ErrorBox({ l, s, locale }: { l: LocksLayout; s: LocksState; locale: Locale }) {
  const e = l.err;
  const rows = s.error ? errorRows(s.error.message, s.error.detail, errCols(l)) : [];
  return (
    <g>
      <rect
        className={`stage-locks-err${s.error ? " stage-locks-err--on" : ""}`}
        x={e.x}
        y={e.y}
        width={e.w}
        height={e.h}
      />
      {s.error ? (
        rows.map((r, k) => (
          <text
            key={k}
            className="stage-locks-err-text"
            x={e.x + 12}
            y={e.y + 22 + k * ERR_LINE}
            xmlSpace="preserve"
          >
            {r}
          </text>
        ))
      ) : (
        <text className="stage-locks-err-empty" x={e.x + e.w / 2} y={e.y + e.h / 2 + 4}>
          {LOCKS_SCENE_TEXT[locale].noError}
        </text>
      )}
    </g>
  );
}

function LocksStage({
  state,
  locale,
  l,
  className,
}: {
  state: LocksState;
  locale: Locale;
  l: LocksLayout;
  className: string;
}) {
  const text = LOCKS_SCENE_TEXT[locale];
  const timeLabel = `t = ${sec(state.time)} s`;
  const timeW = Math.ceil(textW(timeLabel, 12)) + 16;
  const m = l.tx[0].x;
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={stateLine(state)}
    >
      <rect
        className={`stage-locks-time${state.changed.includes("time") ? " stage-locks-time--changed" : ""}`}
        x={m}
        y={4}
        width={timeW}
        height={20}
      />
      <text className="stage-locks-time-label" x={m + timeW / 2} y={18}>
        {timeLabel}
      </text>
      <text className="stage-locks-dim stage-locks-check--end" x={l.w - m} y={18}>
        {text.timeout}
      </text>
      {state.txs.map((t, i) => (
        <TxCard key={t.name} l={l} b={l.tx[i]} t={t} s={state} locale={locale} />
      ))}
      {state.rows.map((r, i) => (
        <RowCard key={r.id} b={l.rows[i]} r={r} s={state} locale={locale} />
      ))}
      <Graph l={l} s={state} locale={locale} />
      <ErrorBox l={l} s={state} locale={locale} />
    </svg>
  );
}

export function LocksDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = SCENARIOS[preset];
  const frames = useMemo(() => locksFrames(scenario, locale), [scenario, locale]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? LOCKS_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <LocksStage state={frame.state} locale={locale} l={WIDE} className="stage-only-wide" />
          <LocksStage
            state={frame.state}
            locale={locale}
            l={NARROW}
            className="stage-svg--narrow stage-only-narrow"
          />
        </>
      )}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {SCENARIOS.map((s, i) => (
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
