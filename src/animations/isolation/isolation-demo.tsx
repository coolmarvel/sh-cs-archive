"use client";

// 격리 수준 장면 (DB-004). 위에 행 버전 표, 아래에 T1, T2 세로줄의 시간 축 기록. 기록 줄 i 는 두 세로줄에서
// 같은 높이라 번갈아 보낸 순서가 보인다. 기다림은 `warning`, 실패(40001)와 ROLLBACK 은 `danger` 칩.
// 넓은 배치(640)와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  ISO_TEXT,
  LEVELS,
  LEVEL_NAME,
  isolationFrames,
  snapshotText,
  type IsoScenario,
  type IsoState,
  type LogEntry,
} from "./frames";
import { NARROW, PAD, WIDE, type IsoLayout } from "./layout";

export const SCENARIO_LABELS: Record<Locale, Record<IsoScenario, string>> = {
  ko: { reread: "다시 읽기", lost: "갱신 손실", skew: "당직 두 명" },
  en: { reread: "Reread", lost: "Lost update", skew: "Two doctors on call" },
};

/** 글자 폭 어림 (한글 1em, 그 밖 고정폭 0.6em) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

/** 결과 칩 폭 (기다림, 실패, ROLLBACK, 상태) */
export const chipW = (s: string) => Math.ceil(textW(s, 12)) + 10;

export const hasChip = (e: LogEntry) =>
  e.kind === "wait" || e.kind === "error" || e.kind === "rollback";

/** 표의 칸 글자: 행, 확정 값, 확정 전(주인), 잠금 */
export function tableCells(s: IsoState): string[][] {
  return s.rows.map((r) => [
    r.name,
    r.committed,
    r.pending ? `${r.pending.value} (T${r.pending.owner})` : "-",
    r.lock ? `T${r.lock}` : "-",
  ]);
}

function Scene({
  s,
  l,
  locale,
  label,
  className,
}: {
  s: IsoState;
  l: IsoLayout;
  locale: Locale;
  label: string;
  className: string;
}) {
  const t = ISO_TEXT[locale];
  const head = [t.table.row, t.table.committed, t.table.pending, t.table.lock];
  const colX = (c: number) => l.table.x + l.table.cols.slice(0, c).reduce((a, b) => a + b, 0);
  const cells = tableCells(s);
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      <text className="stage-iso-level" x={12} y={l.levelY}>
        <tspan className="stage-iso-muted">{t.level}: </tspan>
        {LEVEL_NAME[s.level]}
      </text>
      {/* 행 버전 표 */}
      {head.map((h, c) => (
        <g key={`h${c}`}>
          <rect
            className="stage-join-head"
            x={colX(c)}
            y={l.table.y}
            width={l.table.cols[c]}
            height={l.table.headH}
          />
          <text
            className="stage-join-head-label"
            x={colX(c) + l.table.cols[c] / 2}
            y={l.table.y + 14}
          >
            {h}
          </text>
        </g>
      ))}
      {cells.map((row, ri) =>
        row.map((v, c) => {
          const y = l.table.y + l.table.headH + ri * l.table.rowH;
          const r = s.rows[ri];
          const mod =
            c === 1 && s.changed.includes(r.name)
              ? " stage-iso-cell--changed"
              : c === 2 && r.pending
                ? " stage-iso-cell--pending"
                : c === 3 && r.lock
                  ? " stage-iso-cell--lock"
                  : "";
          return (
            <g key={`c${ri}-${c}`}>
              <rect
                className={`stage-join-cell${mod}`}
                x={colX(c)}
                y={y}
                width={l.table.cols[c]}
                height={l.table.rowH}
              />
              <text
                className={`stage-join-value${v === "-" ? " stage-join-value--null" : ""}`}
                x={colX(c) + l.table.cols[c] / 2}
                y={y + 15}
              >
                {v}
              </text>
            </g>
          );
        }),
      )}
      {/* 세로줄 머리: 이름, 상태 칩, 스냅숏 */}
      {([1, 2] as const).map((tx) => {
        const x = l.lanes[tx - 1];
        const st = s.status[tx];
        const word = t.status[st];
        return (
          <g key={`lane${tx}`}>
            <line
              className="stage-iso-lane"
              x1={x}
              x2={x + l.laneW}
              y1={l.headY + 5}
              y2={l.headY + 5}
            />
            <text className="stage-iso-tx" x={x} y={l.headY}>
              T{tx}
            </text>
            {st !== "idle" && (
              <g>
                <rect
                  className={`stage-iso-chip stage-iso-chip--${st}`}
                  x={x + 28}
                  y={l.headY - 13}
                  width={chipW(word)}
                  height={17}
                />
                <text className="stage-iso-chip-label" x={x + 28 + chipW(word) / 2} y={l.headY}>
                  {word}
                </text>
              </g>
            )}
            <text className="stage-iso-snap" x={x} y={l.snapY}>
              {snapshotText(s, tx, locale)}
            </text>
          </g>
        );
      })}
      {/* 시간 축 기록 */}
      {s.log.map((e, i) => {
        const x = l.lanes[e.tx - 1];
        const y = l.logTop + i * l.rowH;
        const now = i === s.current;
        const ry = l.twoLine ? y + 29 : y + 17;
        const right = x + l.laneW - PAD;
        return (
          <g key={`e${i}`}>
            {e.retry && (
              <line className="stage-iso-retry" x1={x} x2={x + l.laneW} y1={y - 2} y2={y - 2} />
            )}
            <rect
              className={`stage-iso-row${now ? " stage-iso-row--now" : ""}`}
              x={x}
              y={y}
              width={l.laneW}
              height={l.rowH - 4}
            />
            <text className="stage-iso-stmt" x={x + PAD} y={y + (l.twoLine ? 15 : 17)}>
              {e.stmt}
            </text>
            {hasChip(e) && (
              <rect
                className={`stage-iso-chip stage-iso-chip--${e.kind}`}
                x={right - chipW(e.result) + 4}
                y={ry - 13}
                width={chipW(e.result)}
                height={17}
              />
            )}
            <text
              className={hasChip(e) ? "stage-iso-chip-label" : "stage-iso-result"}
              x={hasChip(e) ? right - chipW(e.result) / 2 + 4 : right}
              y={ry}
            >
              {e.result}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e) */
export function stageLabel(s: IsoState): string {
  const rows = s.rows
    .map(
      (r) =>
        `${r.name}=${r.committed}${r.pending ? `(${r.pending.value} T${r.pending.owner})` : ""}`,
    )
    .join(" ");
  const cur = s.current >= 0 ? s.log[s.current] : null;
  return `${rows} | T1 ${s.status[1]} T2 ${s.status[2]} | ${cur ? `T${cur.tx} ${cur.stmt} > ${cur.result}` : "-"}`;
}

export function IsolationDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: IsoScenario[] = ["reread", "lost", "skew"];
  const [si, setSi] = useState(useStillChoice());
  const [li, setLi] = useState(useStillChoice(1));
  const scenario = scenarios[si];
  const level = LEVELS[scenario][li];
  const frames = useMemo(() => isolationFrames(scenario, level, locale), [scenario, level, locale]);
  const t = ISO_TEXT[locale];
  const heading =
    locale === "ko"
      ? "격리 수준: 두 트랜잭션이 같은 행을 만날 때 (PostgreSQL 에서 본 결과)"
      : "Isolation levels: two transactions meet on the same rows (as observed in PostgreSQL)";
  return (
    <StepPlayer
      key={`${scenario}-${level}`}
      title={heading}
      frames={frames}
      renderStage={(frame) => {
        const label = stageLabel(frame.state);
        return (
          <>
            <Scene
              s={frame.state}
              l={WIDE}
              locale={locale}
              label={label}
              className="stage-only-wide"
            />
            <Scene
              s={frame.state}
              l={NARROW}
              locale={locale}
              label={label}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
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
          <span className="anim__option-label">{t.level}</span>
          <div className="sh-segment" role="radiogroup" aria-label={t.level}>
            {LEVELS[scenario].map((lv, i) => (
              <button
                key={lv}
                type="button"
                role="radio"
                aria-checked={i === li}
                onClick={() => setLi(i)}
              >
                {LEVEL_NAME[lv]}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
